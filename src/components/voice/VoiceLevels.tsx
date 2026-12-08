"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { CallState } from "@/lib/voice/voice-call";

/** Each bar's share of the level, so the row reads as a voice rather than a block. */
const WEIGHTS = [0.5, 0.8, 1, 0.72, 0.45];

/**
 * Five square bars that move with the call: the caller's mic while it is
 * listening (white), the assistant's voice while it speaks (red), a slow
 * wave while connecting, flat otherwise. Levels are read every frame and
 * written straight to the bars, so React does not re-render per frame.
 * Decorative: the state is announced in words beside it.
 */
export default function VoiceLevels({
  state,
  muted,
  levels,
  size = "md",
}: {
  state: CallState;
  muted: boolean;
  levels: () => { input: number; output: number };
  size?: "sm" | "md";
}) {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const live = state === "listening" || state === "speaking";

  useEffect(() => {
    const els = bars.current;
    if (!live) {
      for (const el of els) el?.style.removeProperty("--lv");
      return;
    }
    let frame = 0;
    let smooth = 0;
    const tick = () => {
      const { input, output } = levels();
      const target = state === "speaking" ? output : muted ? 0 : input;
      // Rise fast, fall slowly: reads as speech, not flicker.
      smooth += (target - smooth) * (target > smooth ? 0.5 : 0.12);
      els.forEach((el, i) => el?.style.setProperty("--lv", String(Math.min(1, smooth * WEIGHTS[i] * 1.6))));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [live, state, muted, levels]);

  const tall = size === "md" ? "h-10" : "h-5";
  const width = size === "md" ? "w-1.5" : "w-1";
  return (
    <span aria-hidden data-state={state} className={`vc-levels flex items-center gap-1 ${tall}`}>
      {WEIGHTS.map((_, i) => (
        <span
          key={i}
          ref={(el) => {
            bars.current[i] = el;
          }}
          className={[
            "vc-bar block h-full origin-center",
            width,
            state === "speaking" ? "bg-sacred" : state === "listening" && !muted ? "bg-white" : "bg-white/30",
          ].join(" ")}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
    </span>
  );
}
