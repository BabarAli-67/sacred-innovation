"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * A paragraph set large whose words light up one after another as it
 * scrolls through the viewport, with a red rail beside it (from 1024px)
 * filling in step with the words. Both are scrubbed, so they track the
 * scroll exactly. The words arrive already rendered by the server as
 * [data-w] spans; this only dims them and brings them back up. Without
 * script, or with reduced motion, the paragraph is simply shown in full and
 * the rail full.
 */
export default function ScrollStatement({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const words = root.querySelectorAll("[data-w]");
      const rail = root.querySelector("[data-rail]");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root, start: "top 80%", end: "bottom 45%", scrub: 0.5 },
      });
      tl.fromTo(words, { opacity: 0.14 }, { opacity: 1, ease: "none", duration: 0.5, stagger: 0.08 });
      if (rail) tl.fromTo(rail, { scaleY: 0 }, { scaleY: 1, ease: "none", duration: tl.duration() }, 0);
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="relative lg:pl-10">
      <span aria-hidden className="absolute top-2 bottom-2 left-0 hidden w-px bg-ink/10 lg:block" />
      <span aria-hidden data-rail className="absolute top-2 bottom-2 left-0 hidden w-px origin-top bg-sacred lg:block" />
      <p className={className}>{children}</p>
    </div>
  );
}
