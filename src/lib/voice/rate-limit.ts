import "server-only";

/**
 * A small sliding-window limit on how many calls one address may start.
 * It lives in this server instance's memory, so on serverless hosting it
 * is per instance and resets on a cold start: a brake on casual abuse,
 * not a guarantee. Pair it with a quota on the API key itself.
 */
const WINDOW_MS = 10 * 60_000;
const LIMIT = 6;
const MAX_TRACKED = 5_000;

const hits = new Map<string, number[]>();

/** Records a call for `key`; returns how many seconds to wait if over the limit, else 0. */
export function takeCallSlot(key: string, now = Date.now()): number {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(key, recent);
    return Math.ceil((WINDOW_MS - (now - recent[0])) / 1000);
  }
  recent.push(now);
  hits.set(key, recent);

  // Keep memory bounded: forget the oldest addresses first.
  if (hits.size > MAX_TRACKED) {
    for (const k of hits.keys()) {
      hits.delete(k);
      if (hits.size <= MAX_TRACKED) break;
    }
  }
  return 0;
}
