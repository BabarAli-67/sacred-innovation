"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export type RailItem = { id: string; num: string; label: string };

/**
 * Navigation for the ten services. On wide screens a numbered rail stays
 * beside the services, marks the one being read and fills a hairline as the
 * reader moves through them; on narrow screens the same links sit in a
 * sticky strip under the navbar that keeps the current service in view.
 * Every entry is an ordinary anchor link, so deep links and the back button
 * behave normally.
 */
export default function ServiceRail({ items, labelledBy }: { items: readonly RailItem[]; labelledBy: string }) {
  const [active, setActive] = useState(0);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const els = items
      .map((it) => document.getElementById(it.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!els.length) return;

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
          }
        },
        { rootMargin: "-38% 0px -58% 0px", threshold: 0 },
      );
      els.forEach((el) => io?.observe(el));
    }

    let ctx: gsap.Context | null = null;
    const fill = fillRef.current;
    const host = els[0].parentElement;
    if (fill && host) {
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo(
          fill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: host, start: "top 40%", end: "bottom 60%", scrub: true },
          },
        );
      });
    }

    return () => {
      io?.disconnect();
      ctx?.revert();
    };
  }, [items]);

  // Keep the current service centred in the narrow-screen strip.
  useEffect(() => {
    const strip = stripRef.current;
    const chip = strip?.querySelector<HTMLElement>(`[data-rail="${active}"]`);
    if (!strip || !chip || strip.scrollWidth <= strip.clientWidth) return;
    const left = chip.offsetLeft - (strip.clientWidth - chip.offsetWidth) / 2;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollTo({ left, behavior: smooth ? "smooth" : "auto" });
  }, [active]);

  return (
    <>
      {/* Narrow screens: sticky strip */}
      <nav
        aria-labelledby={labelledBy}
        className="sticky top-[4.5rem] z-30 -mx-6 border-b border-ink/10 bg-paper/90 backdrop-blur-md sm:-mx-10 lg:hidden"
      >
        <div
          ref={stripRef}
          className="flex gap-2 overflow-x-auto px-6 py-3 [scrollbar-width:none] sm:px-10 [&::-webkit-scrollbar]:hidden"
        >
          {items.map((it, i) => (
            <a
              key={it.id}
              href={`#${it.id}`}
              data-rail={i}
              aria-current={i === active ? "true" : undefined}
              className={[
                "inline-flex h-11 shrink-0 items-center gap-2 border px-4 font-sans text-sm whitespace-nowrap transition-colors duration-300",
                i === active ? "border-ink bg-ink text-white" : "border-ink/15 text-ink/70",
              ].join(" ")}
            >
              <span className={`text-[0.6875rem] tabular-nums ${i === active ? "text-sacred" : "text-ink/40"}`}>
                {it.num}
              </span>
              {it.label}
            </a>
          ))}
        </div>
      </nav>

      {/* Wide screens: sticky rail */}
      <nav aria-labelledby={labelledBy} className="hidden lg:col-span-3 lg:block">
        <div className="sticky top-28 pb-10">
          <div className="relative pl-6">
            <span aria-hidden className="absolute inset-y-0 left-0 w-px bg-ink/12">
              <span ref={fillRef} className="block h-full w-px origin-top bg-sacred" />
            </span>
            <ol>
              {items.map((it, i) => (
                <li key={it.id}>
                  <a
                    href={`#${it.id}`}
                    aria-current={i === active ? "true" : undefined}
                    className={[
                      "group flex items-baseline gap-3 py-2 font-sans text-[0.9375rem] leading-snug transition-colors duration-300",
                      i === active ? "text-ink" : "text-ink/45 hover:text-ink",
                    ].join(" ")}
                  >
                    <span
                      className={`w-6 shrink-0 text-[0.6875rem] tracking-[0.14em] tabular-nums transition-colors duration-300 ${i === active ? "text-sacred" : "text-ink/35"}`}
                    >
                      {it.num}
                    </span>
                    <span
                      className={`transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${i === active ? "translate-x-1" : "group-hover:translate-x-1"}`}
                    >
                      {it.label}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </nav>
    </>
  );
}
