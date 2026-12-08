"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./motion";

/**
 * From 1024px, with motion allowed: the cards ride sideways across a stage
 * that holds still on screen (position: sticky, no pinning wrapper), driven
 * by the vertical scroll. The root is made exactly as tall as the sideways
 * distance plus a screen, so the ride ends as the cards run out. Each photo
 * also drifts inside its frame against the ride, and a bar under the row
 * shows how far along it is. Otherwise (narrow screens, reduced motion, no
 * script) the cards are a row that swipes or a grid; see [data-armed] in
 * guide.css.
 */
function setup(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>("[data-stage]");
  const row = root.querySelector<HTMLElement>("[data-row]");
  const bar = root.querySelector<HTMLElement>("[data-bar]");
  if (!stage || !row) return;
  root.setAttribute("data-armed", "");
  const distance = () => Math.max(0, row.scrollWidth - stage.clientWidth);
  const size = () => {
    root.style.height = `${window.innerHeight + distance()}px`;
  };
  size();
  ScrollTrigger.addEventListener("refreshInit", size);

  const scrub = { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true };
  const ride = gsap.to(row, { x: () => -distance(), ease: "none", scrollTrigger: scrub });
  if (bar) gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { ...scrub } });
  gsap.utils.toArray<HTMLElement>("[data-drift]", root).forEach((img) => {
    gsap.fromTo(
      img,
      { xPercent: -7 },
      {
        xPercent: 7,
        ease: "none",
        scrollTrigger: { trigger: img.parentElement, containerAnimation: ride, start: "left right", end: "right left", scrub: true },
      },
    );
  });
  ScrollTrigger.refresh();

  return () => {
    ScrollTrigger.removeEventListener("refreshInit", size);
    root.removeAttribute("data-armed");
    root.style.height = "";
  };
}

export default function HorizontalTrack({ children, bar = true }: { children: ReactNode; bar?: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useMotion(ref, setup, "(min-width: 1024px)");
  return (
    <div ref={ref} className="relative">
      <div data-stage>
        {children}
        {bar ? (
          <div aria-hidden className="mx-auto mt-10 hidden w-full max-w-[90rem] px-14 [[data-armed]_&]:block">
            <div className="relative h-px bg-white/15">
              <span data-bar className="absolute inset-0 origin-left bg-sacred" />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
