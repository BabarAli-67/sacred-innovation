"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./motion";

/**
 * A paragraph read sentence by sentence: as it passes up the screen, the
 * sentence being read is set in full ink and the others recede, like a
 * teleprompter. The sentences ([data-sentence] spans, rendered by the
 * server) keep the paragraph's text exactly. Until armed, all are full ink.
 */
function setup(root: HTMLElement) {
  const parts = gsap.utils.toArray<HTMLElement>(".gd-sentence", root);
  if (parts.length < 2) return;
  root.setAttribute("data-armed", "");
  let current = -1;
  const show = (progress: number) => {
    const next = Math.min(parts.length - 1, Math.floor(progress * parts.length));
    if (next === current) return;
    current = next;
    parts.forEach((p, i) => p.classList.toggle("is-on", i === next));
  };
  show(0);
  const st = ScrollTrigger.create({ trigger: root, start: "top 72%", end: "bottom 38%", onUpdate: (self) => show(self.progress) });
  show(st.progress);
  return () => {
    root.removeAttribute("data-armed");
    parts.forEach((p) => p.classList.remove("is-on"));
  };
}

export default function ReadingFocus({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLParagraphElement | null>(null);
  useMotion(ref, setup);
  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  );
}
