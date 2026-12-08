"use client";

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";

/**
 * A card whose surface leans toward a fine pointer (a few degrees at most)
 * and carries a soft light under it. The lean is CSS (.gd-tilt), so touch
 * screens and reduced motion get a flat card. Contents come from the server.
 */
export default function TiltCard({ children, className = "", style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(x * 7).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
    el.style.setProperty("--sx", `${Math.round(e.clientX - r.left)}px`);
    el.style.setProperty("--sy", `${Math.round(e.clientY - r.top)}px`);
  };
  const leave = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };
  return (
    <div onPointerMove={move} onPointerLeave={leave} className={`gd-tilt spot-host group relative isolate overflow-hidden ${className}`} style={style}>
      <span aria-hidden className="spot pointer-events-none absolute inset-0 -z-10" />
      {children}
    </div>
  );
}
