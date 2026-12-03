"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Photo } from "./photos";
import { pad } from "@/lib/page-copy";

type Value = { title: string; body: string };

/**
 * Care, Craftsmanship, Character as a scroll story. On wide screens a photo
 * stays pinned beside the values (CSS sticky, no scroll hijacking) and wipes
 * up to the next photo as each value reaches the middle of the screen; the
 * value in focus is set in full ink while the others recede, and a hairline
 * underneath tracks progress through all three. On narrow screens each value
 * simply carries its own photo.
 */
export default function ValuesStory({ values, images }: { values: readonly Value[]; images: readonly Photo[] }) {
  const listRef = useRef<HTMLOListElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-value]"));

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      // A one-pixel line across the middle of the viewport: whichever value
      // it crosses is the one in focus.
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.value));
          }
        },
        { rootMargin: "-50% 0px -50% 0px", threshold: 0 },
      );
      items.forEach((el) => io?.observe(el));
    }

    let ctx: gsap.Context | null = null;
    const bar = barRef.current;
    if (bar && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: list, start: "top 50%", end: "bottom 50%", scrub: true },
          },
        );
      });
    }

    return () => {
      io?.disconnect();
      ctx?.revert();
    };
  }, []);

  return (
    <div className="grid gap-x-16 lg:grid-cols-12">
      {/* Pinned photo — wide screens only */}
      <div className="hidden lg:col-span-6 lg:block">
        <div className="sticky top-28 h-[min(72vh,44rem)]">
          <div className="relative h-full overflow-hidden bg-stone-warm">
            {images.map((img, i) => (
              <div
                key={img.src}
                className="vs-media absolute inset-0"
                data-state={i <= active ? "on" : "next"}
              >
                <Image src={img.src} alt={img.alt} fill sizes="(min-width: 1024px) 44vw, 1px" className="object-cover" />
              </div>
            ))}
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-ink/70 to-transparent" />
            <div aria-hidden className="absolute inset-x-6 bottom-6 flex items-end justify-between text-white">
              <span className="font-display text-[clamp(3rem,5vw,4.5rem)] leading-none tabular-nums">
                {pad(active)}
              </span>
              <span className="pb-2 font-sans text-xs tracking-[0.26em] text-white/70">
                / {pad(values.length - 1)}
              </span>
            </div>
          </div>
          <div aria-hidden className="mt-5 h-px w-full bg-ink/12">
            <span ref={barRef} className="block h-px w-full origin-left bg-sacred" />
          </div>
        </div>
      </div>

      <ol ref={listRef} className="lg:col-span-6">
        {values.map((v, i) => (
          <li
            key={v.title}
            data-value={i}
            data-active={i === active ? "" : undefined}
            className="group/value flex flex-col justify-center border-t border-ink/12 py-12 first:border-t-0 lg:min-h-[78vh] lg:border-t-0 lg:py-0"
          >
            <div className="relative mb-8 aspect-[4/3] overflow-hidden bg-stone-warm lg:hidden">
              <Image src={images[i].src} alt={images[i].alt} fill sizes="(min-width: 1024px) 1px, 100vw" className="object-cover" />
            </div>
            <span aria-hidden className="font-sans text-xs tracking-[0.26em] text-sacred">
              {pad(i)}
            </span>
            <h3 className="mt-4 font-display text-[clamp(2.75rem,5.4vw,5.25rem)] leading-[0.95] text-ink transition-colors duration-500 lg:text-ink/20 lg:group-data-[active]/value:text-ink">
              {v.title}
            </h3>
            <p className="mt-6 max-w-[32rem] font-sans text-base leading-relaxed text-pretty text-ink/70 transition-opacity duration-500 sm:text-lg lg:opacity-50 lg:group-data-[active]/value:opacity-100">
              {v.body}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
