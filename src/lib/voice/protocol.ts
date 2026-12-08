/**
 * What the browser and the server agree on for a voice call. Nothing here
 * is secret: the API key never leaves the server (see ./token.ts).
 */

/** The endpoint the browser asks for a one-call pass. */
export const VOICE_SESSION_PATH = "/api/voice/session";

/** What that endpoint returns: a single-use, short-lived pass to the Live API. */
export type VoiceSessionGrant = {
  /** WebSocket URL with the ephemeral token already in it. */
  url: string;
  /** "models/…", repeated in the opening setup message. */
  model: string;
  /** ISO time after which the pass can no longer open a call. */
  connectBy: string;
};

/** Why the endpoint refused, as the browser should explain it. */
export type VoiceSessionRefusal = {
  error: "unavailable" | "forbidden" | "rate-limited" | "upstream";
};

/**
 * Sent as the caller's first text once the line is open, so the assistant
 * greets them instead of waiting in silence. The instructions tell the
 * model what it means and never to say it aloud.
 */
export const CALL_CONNECTED_CUE = "[call connected]";

/** Audio the Live API expects in, and sends back. */
export const INPUT_SAMPLE_RATE = 16_000;
export const OUTPUT_SAMPLE_RATE = 24_000;

/** A call ends itself before the API's connection lifetime (about 10 minutes) runs out. */
export const MAX_CALL_MS = 9 * 60_000;
