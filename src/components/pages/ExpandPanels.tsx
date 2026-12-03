"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import { pad, splitLabel } from "@/lib/page-copy";
import type { Photo } from "./photos";

/**
 * The five reasons as photo panels. Adapted from the "Hover Expand Gallery"
 * pattern (21st.dev): on wide screens the panels sit side by side, the one in
 * focus opens wide to show its copy while the rest close to slim columns
 * carrying their names upright. Pointing, clicking or tabbing to a panel
 * opens it. Below 1024px the same panels stack as an accordion.
 *
 * All the copy is in the page at all times (only its visibility changes), so
 * it reads in full to screen readers and search engines.
 */
export default function ExpandPanels({ items, images }: { items: readonly string[]; images: readonly Photo[] }) {
  const [active, setActive] = useState(0);

  return (
    <ul className="flex flex-col gap-2 lg:h-[min(40rem,78vh)] lg:flex-row lg:gap-3">
      {items.map((text, i) => {
        const { label, rest } = splitLabel(text);
        const on = i === active;
        return (
          <li
            key={label}
            data-on={on ? "" : undefined}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setActive(i);
            }}
            className="xp-panel group/xp relative isolate overflow-hidden bg-ink-700 lg:min-w-0 lg:[flex:var(--grow)_1_0%]"
            style={{ "--grow": on ? 5 : 1 } as CSSProperties}
          >
            <Image
              src={images[i].src}
              alt=""
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="-z-20 object-cover opacity-50 transition-[opacity,scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[on]/xp:scale-100 group-data-[on]/xp:opacity-70 lg:scale-110"
            />
            <div
              aria-hidden
              className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/75 to-ink/35 lg:from-ink lg:via-ink/60 lg:to-ink/20"
            />

            <button
              type="button"
              aria-expanded={on}
              aria-controls={`xp-body-${i}`}
              aria-label={label}
              onClick={() => setActive(i)}
              onFocus={() => setActive(i)}
              className="relative flex min-h-20 w-full cursor-pointer items-center gap-4 px-5 py-5 text-left outline-offset-[-4px] lg:absolute lg:inset-0 lg:block lg:p-0"
            >
              <span className="font-sans text-[0.6875rem] tracking-[0.22em] text-white/60 tabular-nums lg:absolute lg:top-6 lg:left-6">
                {pad(i)}
              </span>
              {/* Narrow screens: the name in a row */}
              <span aria-hidden className="flex-1 font-display text-[1.375rem] leading-tight text-white lg:hidden">
                {label}
              </span>
              <span
                aria-hidden
                className="relative block size-4 shrink-0 lg:hidden"
              >
                <span className="absolute top-1/2 left-0 h-px w-4 -translate-y-1/2 bg-sacred" />
                <span
                  className={`absolute top-0 left-1/2 h-4 w-px -translate-x-1/2 bg-sacred transition-transform duration-300 ${on ? "rotate-90" : ""}`}
                />
              </span>
              {/* Wide screens: the name standing upright while closed */}
              <span
                aria-hidden
                className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 rotate-180 font-display text-[1.625rem] whitespace-nowrap text-white transition-opacity duration-300 [writing-mode:vertical-rl] lg:block lg:group-data-[on]/xp:opacity-0"
              >
                {label}
              </span>
            </button>

            <div id={`xp-body-${i}`} className="xp-body pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0">
              <div className="overflow-hidden">
                <p className="max-w-[34rem] px-5 pb-7 lg:w-[clamp(20rem,38vw,34rem)] lg:max-w-none font-sans text-base leading-relaxed text-pretty text-white/80 sm:text-lg lg:px-9 lg:pb-9">
                  <strong className="sr-only font-normal lg:not-sr-only lg:mb-4 lg:block lg:font-display lg:text-[clamp(1.75rem,2.6vw,2.75rem)] lg:leading-[1.05] lg:text-white">
                    {label}
                    <span className="text-sacred">:</span>
                  </strong>
                  {rest}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
