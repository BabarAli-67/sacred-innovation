import "server-only";
import { MAX_SESSION_MS, type VoiceSessionGrant } from "./protocol";
import { voiceInstructions } from "./instructions";

/**
 * Mints the browser's pass to the Gemini Live API: an ephemeral token,
 * created here with the API key, that the browser uses once to open its
 * own WebSocket. The key itself never reaches the client.
 *
 * The whole session setup (model, voice, instructions) is locked into the
 * token. With no field mask, the API uses the token's setup in full and
 * ignores whatever setup message the browser sends, so nobody can reuse a
 * pass with different instructions or a different model.
 *
 * The pass is single-use and expires shortly after the longest a session
 * may run, so a client that ignores the browser-side limits still cannot
 * keep a session going on it.
 *
 * When the API reports the key's quota is spent (HTTP 429), no more passes
 * are requested from it until its retry time has passed: visitors get a
 * clear "try later" instead of a stream of failing calls.
 *
 * Environment (server only, never NEXT_PUBLIC_):
 *   GEMINI_API_KEY      required
 *   GEMINI_LIVE_MODEL   optional, default below
 *   GEMINI_LIVE_VOICE   optional, default below
 */

const API = "https://generativelanguage.googleapis.com";
const VERSION = "v1beta";
const DEFAULT_MODEL = "gemini-4-live";
const DEFAULT_VOICE = "Kore";

/** How long the pass may be used to open a session, and how long a session may run on it. */
const CONNECT_WINDOW_MS = 60_000;
const SESSION_WINDOW_MS = MAX_SESSION_MS + 30_000;
/** How long to stop asking after a quota refusal that names no retry time. */
const QUOTA_BACKOFF_MS = 5 * 60_000;

export class VoiceConfigError extends Error {}
export class VoiceUpstreamError extends Error {}
export class VoiceQuotaError extends Error {
  constructor(readonly retryAfterSeconds: number) {
    super("Gemini API quota exhausted");
  }
}

let quotaBlockedUntil = 0;

/** Seconds until passes may be requested again after a quota refusal; 0 if now. */
export function quotaWait(now = Date.now()) {
  return quotaBlockedUntil > now ? Math.ceil((quotaBlockedUntil - now) / 1000) : 0;
}

export function voiceConfigured() {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function modelName() {
  const raw = process.env.GEMINI_LIVE_MODEL?.trim() || DEFAULT_MODEL;
  return raw.startsWith("models/") ? raw : `models/${raw}`;
}

export async function createVoiceSession(): Promise<VoiceSessionGrant> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new VoiceConfigError("GEMINI_API_KEY is not set");

  const model = modelName();
  const now = Date.now();
  const connectBy = new Date(now + CONNECT_WINDOW_MS).toISOString();

  const res = await fetch(`${API}/${VERSION}/auth_tokens`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    body: JSON.stringify({
      uses: 1,
      expireTime: new Date(now + SESSION_WINDOW_MS).toISOString(),
      newSessionExpireTime: connectBy,
      bidiGenerateContentSetup: {
        model,
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: process.env.GEMINI_LIVE_VOICE?.trim() || DEFAULT_VOICE },
            },
          },
        },
        systemInstruction: { parts: [{ text: voiceInstructions() }] },
        // Automatic voice activity detection, and speech that starts while
        // the assistant is talking interrupts it (the API's defaults, locked).
        realtimeInputConfig: {
          automaticActivityDetection: { disabled: false },
          activityHandling: "START_OF_ACTIVITY_INTERRUPTS",
        },
      },
    }),
  });

  if (res.status === 429) {
    const header = Number(res.headers.get("retry-after"));
    const ms = Number.isFinite(header) && header > 0 ? header * 1000 : QUOTA_BACKOFF_MS;
    quotaBlockedUntil = Date.now() + ms;
    throw new VoiceQuotaError(Math.ceil(ms / 1000));
  }
  if (!res.ok) {
    // The body can describe the request; it never contains the key.
    const detail = await res.text().catch(() => "");
    throw new VoiceUpstreamError(`auth_tokens ${res.status}: ${detail.slice(0, 500)}`);
  }

  const { name } = (await res.json()) as { name?: unknown };
  // The token goes into a URL; refuse anything that isn't a plain token.
  if (typeof name !== "string" || !/^[\w\-./]+$/.test(name)) {
    throw new VoiceUpstreamError("auth_tokens returned no usable token");
  }

  return {
    url: `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.${VERSION}.GenerativeService.BidiGenerateContentConstrained?access_token=${name}`,
    model,
    connectBy,
  };
}
