"use client";

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";

/**
 * A list item whose surface carries a soft red light that follows the
 * pointer (.spot in pages.css, as on the contact page's service cards).
 * Its contents are rendered by the server and passed in.
 */
export default function SpotCard({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const track = (e: ReactPointerEvent<HTMLLIElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--sx", `${Math.round(e.clientX - r.left)}px`);
    el.style.setProperty("--sy", `${Math.round(e.clientY - r.top)}px`);
  };
  return (
    <li onPointerMove={track} className={`spot-host group relative isolate overflow-hidden ${className}`} style={style}>
      <span aria-hidden className="spot spot-soft pointer-events-none absolute inset-0 -z-10" />
      {children}
    </li>
  );
}
