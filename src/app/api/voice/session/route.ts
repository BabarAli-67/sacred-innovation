import type { NextRequest } from "next/server";
import type { VoiceSessionGrant, VoiceSessionRefusal } from "@/lib/voice/protocol";
import { takeCallSlot } from "@/lib/voice/rate-limit";
import { createVoiceSession, voiceConfigured } from "@/lib/voice/token";

const NO_STORE = { "cache-control": "no-store" };

const refuse = (status: number, error: VoiceSessionRefusal["error"], headers: Record<string, string> = {}) =>
  Response.json({ error } satisfies VoiceSessionRefusal, { status, headers: { ...NO_STORE, ...headers } });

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

function clientAddress(request: NextRequest) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

/**
 * POST /api/voice/session: a single-use pass for one voice call.
 * The Gemini API key stays here; the browser only ever sees a short-lived
 * token that opens one call with the site's locked setup.
 */
export async function POST(request: NextRequest) {
  if (!sameSite(request)) return refuse(403, "forbidden");
  if (!voiceConfigured()) return refuse(503, "unavailable");

  const wait = takeCallSlot(clientAddress(request));
  if (wait) return refuse(429, "rate-limited", { "retry-after": String(wait) });

  try {
    const grant: VoiceSessionGrant = await createVoiceSession();
    return Response.json(grant, { headers: NO_STORE });
  } catch (error) {
    console.error("[voice] could not create a Live API session:", error instanceof Error ? error.message : error);
    return refuse(502, "upstream");
  }
}
