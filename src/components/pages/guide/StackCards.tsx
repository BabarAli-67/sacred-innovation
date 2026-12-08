"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useMotion } from "./motion";

/**
 * Cards that pile up: each sticks a little lower than the one before, and as
 * the next slides over it the card beneath shrinks back and dims, so the
 * stack reads as a deck being laid down. From 1024px only (the cards stick
 * there); the cards themselves are rendered by the server and passed in.
 */
function setup(root: HTMLElement) {
  const cards = gsap.utils.toArray<HTMLElement>("[data-card]", root);
  // Each card sticks at 7rem plus 1.5rem per card before it (see Stack).
  cards.slice(0, -1).forEach((card, i) => {
    const next = cards[i + 1];
    const inner = card.querySelector<HTMLElement>("[data-card-inner]");
    const shade = card.querySelector<HTMLElement>("[data-card-shade]");
    if (!inner) return;
    const depth = cards.length - 1 - i;
    const scrollTrigger = { trigger: next, start: "top 85%", end: `top ${112 + (i + 1) * 24}px`, scrub: true };
    gsap.to(inner, { scale: 1 - Math.min(depth, 3) * 0.035, ease: "none", transformOrigin: "50% 0%", scrollTrigger });
    // The card stays opaque (so the deck never shows through); a wash over it dims it.
    if (shade) gsap.fromTo(shade, { opacity: 0 }, { opacity: 0.6, ease: "none", scrollTrigger: { ...scrollTrigger } });
  });
}

export default function StackCards({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useMotion(ref, setup, "(min-width: 1024px)");
  return (
    <div ref={ref} className="relative">
      {children}
    </div>
  );
}
