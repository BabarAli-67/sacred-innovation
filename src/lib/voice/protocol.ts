/**
 * What the browser and the server agree on for a voice session. Nothing
 * here is secret: the API key never leaves the server (see ./token.ts).
 */

/** The voice assistant's name, in the widget and in her instructions. */
export const ASSISTANT_NAME = "Luna";

/** The endpoint the browser asks for a one-session pass. */
export const VOICE_SESSION_PATH = "/api/voice/session";

/** What that endpoint returns: a single-use, short-lived pass to the Live API. */
export type VoiceSessionGrant = {
  /** WebSocket URL with the ephemeral token already in it. */
  url: string;
  /** "models/…", repeated in the opening setup message. */
  model: string;
  /** ISO time after which the pass can no longer open a session. */
  connectBy: string;
};

/** Why the endpoint refused, as the browser should explain it. */
export type VoiceSessionRefusal = {
  error:
    | "unavailable" // no API key configured
    | "forbidden" // not asked by this site's own pages
    | "rate-limited" // this visitor started too many sessions
    | "busy" // too many sessions running site-wide
    | "quota" // the API key's quota is used up
    | "upstream"; // the API failed in some other way
};

/**
 * Sent as the visitor's first text once the line is open, so the assistant
 * greets them instead of waiting in silence. The instructions tell the
 * model what it means and never to say it aloud.
 */
export const CALL_CONNECTED_CUE = "[call connected]";

/** Audio the Live API expects in, and sends back. */
export const INPUT_SAMPLE_RATE = 16_000;
export const OUTPUT_SAMPLE_RATE = 24_000;

/* Usage limits. The browser enforces them for every visitor; the server
   backs them with the pass's own expiry and its rate limits. */

/** The longest a session may run. */
export const MAX_SESSION_MS = 3 * 60_000;
/** A session with no speech (either side) or interaction for this long ends itself. */
export const IDLE_TIMEOUT_MS = 25_000;
/** How long before that the visitor is warned. */
export const IDLE_WARNING_MS = 8_000;
