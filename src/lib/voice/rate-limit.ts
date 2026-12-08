import "server-only";

export type Rule = { windowMs: number; limit: number };

/**
 * Sliding-window counters, one list of start times per key, checked
 * against several windows at once (a burst limit, a ten-minute limit, a
 * daily limit…).
 *
 * They live in this server instance's memory, so on serverless hosting
 * they are per instance and reset on a cold start: a solid brake on one
 * visitor spamming sessions, not a hard global guarantee. Pair them with a
 * quota on the API key itself in Google AI Studio / Cloud console.
 */
export class SlidingWindow {
  private hits = new Map<string, number[]>();
  private readonly longest: number;

  constructor(
    private readonly rules: readonly Rule[],
    private readonly maxKeys = 5_000,
  ) {
    this.longest = Math.max(...rules.map((r) => r.windowMs));
  }

  private recent(key: string, now: number) {
    const times = (this.hits.get(key) ?? []).filter((t) => now - t < this.longest);
    if (times.length) this.hits.set(key, times);
    else this.hits.delete(key);
    return times;
  }

  /** Seconds until `key` may start another session under every rule; 0 if it may now. Records nothing. */
  wait(key: string, now = Date.now()): number {
    const times = this.recent(key, now);
    let ms = 0;
    for (const { windowMs, limit } of this.rules) {
      const inWindow = times.filter((t) => now - t < windowMs);
      if (inWindow.length >= limit) {
        // The count drops below the limit when this entry leaves the window.
        ms = Math.max(ms, inWindow[inWindow.length - limit] + windowMs - now);
      }
    }
    return Math.ceil(ms / 1000);
  }

  record(key: string, now = Date.now()) {
    const times = this.recent(key, now);
    times.push(now);
    this.hits.delete(key); // re-insert, so the map's order is least recently seen first
    this.hits.set(key, times);
    // Keep memory bounded: forget the least recently seen keys first.
    if (this.hits.size > this.maxKeys) {
      for (const k of this.hits.keys()) {
        this.hits.delete(k);
        if (this.hits.size <= this.maxKeys) break;
      }
    }
  }
}
