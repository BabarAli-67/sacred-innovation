"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * The process steps as a timeline: a red line fills down the rail as the
 * reader scrolls through the steps (scrubbed), and each step's marker lights
 * as the step reaches the upper third of the screen, staying lit below it.
 * The steps (<li data-step>) are rendered by the server and passed in.
 *
 * Until this arms the track (data-armed), every step shows lit and the rail
 * full, which is also what no script and reduced motion get (see .pt-* in
 * pages.css).
 */
export default function ProcessTrack({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const fill = root.querySelector<HTMLElement>("[data-fill]");
      if (fill) {
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top 65%", end: "bottom 65%", scrub: 0.4 },
          },
        );
      }
      root.querySelectorAll<HTMLElement>("[data-step]").forEach((step) => {
        ScrollTrigger.create({
          trigger: step,
          start: "top 65%",
          end: "max",
          toggleClass: { targets: step, className: "is-on" },
        });
      });
    }, root);
    root.setAttribute("data-armed", "");
    return () => {
      root.removeAttribute("data-armed");
      ctx.revert();
    };
  }, []);

  return (
    <div ref={ref} className="pt-track relative">
      <span aria-hidden className={`absolute top-3 bottom-3 left-[5px] w-px ${dark ? "bg-white/15" : "bg-ink/15"}`} />
      <span aria-hidden data-fill className="absolute top-3 bottom-3 left-[5px] w-px origin-top bg-sacred" />
      <ol>{children}</ol>
    </div>
  );
}
