"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./motion";

/**
 * Drives the steps: a red line runs along the row (down the column below
 * 1024px), scrubbed to the scroll, and each step's outlined numeral fills
 * with red as the line reaches it. On a row every step sits at the same
 * height, so the line's progress decides; in a column each step lights as
 * it reaches the upper part of the screen. Until armed, every step shows
 * filled, which is also what no script and reduced motion get.
 */
function wide(root: HTMLElement) {
  const steps = gsap.utils.toArray<HTMLElement>("[data-step]", root);
  root.setAttribute("data-armed", "");
  const light = (progress: number) =>
    steps.forEach((s, i) => s.classList.toggle("is-lit", progress >= i / steps.length + 0.02 || progress > 0.98));
  gsap.fromTo(
    root.querySelector("[data-fill-x]"),
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { trigger: root, start: "top 72%", end: "bottom 62%", scrub: 0.5, onUpdate: (st) => light(st.progress) },
    },
  );
  return () => {
    root.removeAttribute("data-armed");
    steps.forEach((s) => s.classList.remove("is-lit"));
  };
}

function narrow(root: HTMLElement) {
  const steps = gsap.utils.toArray<HTMLElement>("[data-step]", root);
  root.setAttribute("data-armed", "");
  gsap.fromTo(
    root.querySelector("[data-fill-y]"),
    { scaleY: 0 },
    { scaleY: 1, ease: "none", scrollTrigger: { trigger: root, start: "top 65%", end: "bottom 65%", scrub: 0.4 } },
  );
  steps.forEach((step) =>
    ScrollTrigger.create({ trigger: step, start: "top 65%", end: "max", toggleClass: { targets: step, className: "is-lit" } }),
  );
  return () => {
    root.removeAttribute("data-armed");
    steps.forEach((s) => s.classList.remove("is-lit"));
  };
}

export default function StepsLine({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useMotion(ref, wide, "(min-width: 1024px)");
  useMotion(ref, narrow, "(max-width: 1023.98px)");
  return (
    <div ref={ref} className="relative">
      {/* Row line (from 1024px), through the step markers */}
      <span aria-hidden className="absolute top-[7.25rem] right-0 left-0 hidden h-px bg-ink/15 lg:block" />
      <span aria-hidden data-fill-x className="absolute top-[7.25rem] right-0 left-0 hidden h-px origin-left bg-sacred lg:block" />
      {/* Column line (below 1024px) */}
      <span aria-hidden className="absolute top-2 bottom-2 left-[5px] w-px bg-ink/15 lg:hidden" />
      <span aria-hidden data-fill-y className="absolute top-2 bottom-2 left-[5px] w-px origin-top bg-sacred lg:hidden" />
      {children}
    </div>
  );
}
