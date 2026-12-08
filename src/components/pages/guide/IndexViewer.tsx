"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Photo } from "../photos";

/**
 * The services index's sticky viewer (from 1024px): a photo frame that
 * irises open on the service being read, and a counter whose digits roll to
 * its number. The service being read is the one crossing the middle of the
 * screen. The services themselves are rendered by the server and passed in
 * as children; this only watches them.
 */
export default function IndexViewer({ photos, children }: { photos: readonly Photo[]; children: ReactNode }) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof IntersectionObserver === "undefined") return;
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-index-item]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(items.indexOf(e.target as HTMLElement));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const total = photos.length;
  const tens = Math.floor((active + 1) / 10);
  const ones = (active + 1) % 10;

  return (
    <div className="grid gap-x-16 lg:grid-cols-12">
      <div aria-hidden className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] max-h-[calc(100svh-12rem)] w-full overflow-hidden bg-ink-700">
            {photos.map((p, i) => (
              <div key={p.src + i} data-on={i === active ? "" : undefined} className="gd-iris absolute inset-0">
                <Image src={p.src} alt="" fill sizes="(min-width: 1440px) 520px, 38vw" className="object-cover" />
              </div>
            ))}
            <span className="absolute inset-x-0 bottom-0 z-10 h-1/3 bg-[linear-gradient(0deg,rgb(11_11_11/0.55),transparent)]" />
            {/* The counter: each digit is a strip of 0–9 that rolls into place (one em per digit). */}
            <div className="absolute bottom-5 left-6 z-10 flex items-end gap-3 font-display text-white">
              <span className="flex h-[1em] overflow-hidden text-[clamp(4rem,7vw,6.5rem)] leading-none tabular-nums">
                {[tens, ones].map((digit, k) => (
                  <span key={k} className="gd-odo flex flex-col" style={{ transform: `translateY(${-digit}em)` }}>
                    {Array.from({ length: 10 }, (_, n) => (
                      <span key={n} className="block h-[1em]">
                        {n}
                      </span>
                    ))}
                  </span>
                ))}
              </span>
              <span className="mb-2 font-sans text-xs tracking-[0.24em] text-white/70 tabular-nums">
                / {String(total).padStart(2, "0")}
              </span>
            </div>
          </div>
          {/* Progress through the services */}
          <div className="mt-4 flex gap-1.5">
            {photos.map((p, i) => (
              <span
                key={p.src + i}
                className={`block h-0.5 flex-1 transition-colors duration-500 ${i <= active ? "bg-sacred" : "bg-ink/12"}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div ref={listRef} className="lg:col-span-7">
        {children}
      </div>
    </div>
  );
}
