import type { NextRequest } from "next/server";
import { MAX_SESSION_MS, type VoiceSessionGrant, type VoiceSessionRefusal } from "@/lib/voice/protocol";
import { SlidingWindow } from "@/lib/voice/rate-limit";
import { createVoiceSession, quotaWait, voiceConfigured, VoiceQuotaError } from "@/lib/voice/token";

/* ------------------------------------------------------------ limits */

const SECOND = 1_000;
const MINUTE = 60 * SECOND;
const DAY = 24 * 60 * MINUTE;

const envInt = (name: string, fallback: number) => {
  const value = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

/**
 * Per visitor, counted separately by IP address and by browser session
 * (an anonymous cookie): one session every 15 seconds, five per ten
 * minutes, twenty per day. Either count reaching a limit refuses.
 */
const perVisitor = new SlidingWindow([
  { windowMs: 15 * SECOND, limit: 1 },
  { windowMs: 10 * MINUTE, limit: 5 },
  { windowMs: DAY, limit: envInt("VOICE_VISITOR_DAILY_LIMIT", 20) },
]);

/**
 * Site-wide, to protect the API key's quota: sessions started within one
 * session's lifetime approximate how many run at once (default 3, the
 * kind of concurrency a free tier allows), plus a daily total.
 */
const siteWide = new SlidingWindow([
  { windowMs: MAX_SESSION_MS + 30 * SECOND, limit: envInt("VOICE_MAX_CONCURRENT", 3) },
  { windowMs: DAY, limit: envInt("VOICE_DAILY_LIMIT", 200) },
]);

const SITE = "site";
const COOKIE = "si_voice";

/* ----------------------------------------------------------- helpers */

const NO_STORE = { "cache-control": "no-store" };

function respond(body: VoiceSessionGrant | VoiceSessionRefusal, status: number, extra: Record<string, string> = {}) {
  return Response.json(body, { status, headers: { ...NO_STORE, ...extra } });
}

/**
 * Only this site's own pages may ask for a pass: the browser's Origin must
 * be the host the request came in on (or one listed in
 * VOICE_ALLOWED_ORIGINS, comma-separated, for a separate front end).
 * Nothing about the host is hard-coded, so it works on localhost and on
 * the deployed domain alike.
 */
function sameSite(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false;
  }
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host && originHost === host) return true;
  const allowed = (process.env.VOICE_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  return allowed.includes(origin);
}

/**
 * The visitor's IP as the hosting proxy reports it, or null when there is
 * no proxy header (local or bare self-hosting). Without one, every visitor
 * would share a single "unknown" key and the per-visitor limit would throttle
 * the whole site, so that case falls back to the browser-session count and
 * the site-wide limits.
 */
function clientAddress(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip")?.trim() || null;
}

/** The browser session's anonymous id, and the cookie to set if it is new. */
function browserSession(request: NextRequest) {
  const existing = request.cookies.get(COOKIE)?.value;
  if (existing && /^[\w-]{16,64}$/.test(existing)) return { id: existing, setCookie: null };
  const id = crypto.randomUUID();
  const secure = request.nextUrl.protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  const setCookie = `${COOKIE}=${id}; Path=/api/voice; Max-Age=${DAY / SECOND}; HttpOnly; SameSite=Strict${secure ? "; Secure" : ""}`;
  return { id, setCookie };
}

/* ------------------------------------------------------------- route */

/**
 * POST /api/voice/session: a single-use pass for one voice session.
 * The Gemini API key stays here; the browser only ever sees a short-lived
 * token that opens one session with the site's locked setup.
 *
 * Refusals: 403 not from this site · 503 not configured · 429 with
 * Retry-After when a visitor or the site is over its limits, or the key's
 * quota is spent · 502 the API failed.
 */
export async function POST(request: NextRequest) {
  if (!sameSite(request)) return respond({ error: "forbidden" }, 403);
  if (!voiceConfigured()) return respond({ error: "unavailable" }, 503);

  const session = browserSession(request);
  const cookie: Record<string, string> = session.setCookie ? { "set-cookie": session.setCookie } : {};
  const refuse = (error: VoiceSessionRefusal["error"], seconds: number) =>
    respond({ error }, 429, { "retry-after": String(Math.max(1, seconds)), ...cookie });

  const quota = quotaWait();
  if (quota) return refuse("quota", quota);

  const now = Date.now();
  const ip = clientAddress(request);
  const visitorKeys = ip ? [`ip:${ip}`, `sid:${session.id}`] : [`sid:${session.id}`];
  const visitorWait = Math.max(...visitorKeys.map((key) => perVisitor.wait(key, now)));
  if (visitorWait) return refuse("rate-limited", visitorWait);
  const siteWait = siteWide.wait(SITE, now);
  if (siteWait) return refuse("busy", siteWait);

  // Count the attempt before asking the API, so parallel requests can't slip past.
  for (const key of visitorKeys) perVisitor.record(key, now);
  siteWide.record(SITE, now);

  try {
    const grant = await createVoiceSession();
    return respond(grant, 200, cookie);
  } catch (error) {
    if (error instanceof VoiceQuotaError) {
      console.warn("[voice] Gemini API quota exhausted; pausing new sessions for", error.retryAfterSeconds, "s");
      return refuse("quota", error.retryAfterSeconds);
    }
    console.error("[voice] could not create a Live API session:", error instanceof Error ? error.message : error);
    return respond({ error: "upstream" }, 502, cookie);
  }
}
