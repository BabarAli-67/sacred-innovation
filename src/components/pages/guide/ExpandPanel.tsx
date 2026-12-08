"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useMotion } from "./motion";

/**
 * The closing band arrives as an inset dark panel and opens out to the full
 * width of the screen as it rises, so the page ends on a wide, quiet
 * frame. Scrubbed clip-path; the content inside never moves. Reduced
 * motion, or no script, gets the open band.
 */
function setup(root: HTMLElement) {
  gsap.fromTo(
    root,
    { clipPath: "inset(6% 7% 0% 7%)" },
    { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "top 20%", scrub: 0.5 } },
  );
}

export default function ExpandPanel({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useMotion(ref, setup);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
