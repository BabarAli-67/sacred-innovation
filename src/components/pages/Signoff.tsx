"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * The document's closing brand lines, set large. With `kinetic`, the lines
 * slide in from opposite sides as the reader scrolls through them (scrubbed,
 * so they track the scroll exactly), the last line in the brand red. Without
 * it, or with reduced motion, they simply sit in place.
 */
export default function Signoff({ lines, kinetic = true }: { lines: readonly string[]; kinetic?: boolean }) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !kinetic) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-signoff-line]", root).forEach((line, i) => {
        gsap.fromTo(
          line,
          { xPercent: i % 2 ? -14 : 14, opacity: 0.15 },
          {
            xPercent: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top 95%", end: "bottom 70%", scrub: 0.6 },
          },
        );
      });
    }, root);
    return () => ctx.revert();
  }, [kinetic]);

  return (
    <div ref={rootRef} className="overflow-hidden">
      {lines.map((line, i) => (
        <p
          key={line}
          data-signoff-line
          className={[
            "font-display leading-[1.02] text-balance will-change-transform",
            lines.length > 1
              ? "text-[clamp(2.25rem,6.4vw,6.5rem)]"
              : "text-[clamp(1.875rem,4.6vw,4.25rem)]",
            i === lines.length - 1 && lines.length > 1 ? "mt-3 text-sacred" : "text-white",
          ].join(" ")}
        >
          {line}
        </p>
      ))}
    </div>
  );
}
