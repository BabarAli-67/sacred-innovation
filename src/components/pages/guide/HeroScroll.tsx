"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useMotion } from "./motion";

/**
 * As the hero scrolls away the photo sinks and swells a little behind the
 * copy, which lifts and dims: the page seems to pull away from the opening
 * shot. Scrubbed, transforms and opacity only.
 */
function setup(root: HTMLElement) {
  const scrub = { trigger: root, start: "top top", end: "bottom top", scrub: true };
  gsap.to(root.querySelector("[data-hero-media]"), { yPercent: 16, scale: 1.08, ease: "none", scrollTrigger: scrub });
  gsap.to(root.querySelector("[data-hero-copy]"), { yPercent: -12, opacity: 0.2, ease: "none", scrollTrigger: scrub });
}

export default function HeroScroll({ children, className }: { children: ReactNode; className: string }) {
  const ref = useRef<HTMLElement | null>(null);
  useMotion(ref, setup);
  return (
    <section ref={ref} aria-labelledby="page-title" className={className}>
      {children}
    </section>
  );
}
