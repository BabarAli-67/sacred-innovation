"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import { pad } from "@/lib/page-copy";
import { PICK_SERVICE_EVENT } from "./EstimateForm";

type Item = { title: string; body: string };

/**
 * The six services you can contact Sacred Innovations about. A soft red
 * light follows the pointer across each card. Choosing a card ticks that
 * service in the estimate form and takes the reader there, so it is one
 * step from "this is my project" to the request.
 */
export default function ContactServiceGrid({ items, actionLabel }: { items: readonly Item[]; actionLabel: string }) {
  const track = (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--sx", `${Math.round(e.clientX - r.left)}px`);
    el.style.setProperty("--sy", `${Math.round(e.clientY - r.top)}px`);
  };

  const pick = (title: string) => {
    window.dispatchEvent(new CustomEvent(PICK_SERVICE_EVENT, { detail: title }));
    const target = document.getElementById("estimate");
    if (!target) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <ul className="grid border-t border-l border-white/12 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((s, i) => (
        <li
          key={s.title}
          data-reveal
          onPointerMove={track}
          className="spot-host group relative border-r border-b border-white/12"
        >
          <span aria-hidden className="spot pointer-events-none absolute inset-0" />
          <article className="relative flex h-full flex-col p-7 sm:p-9 lg:p-10">
            <div className="flex items-start justify-between gap-6">
              <span
                aria-hidden
                className="font-display text-[3.25rem] leading-none text-transparent transition-[-webkit-text-stroke-color] duration-500 [-webkit-text-stroke:1px_rgb(255_255_255/0.32)] group-hover:[-webkit-text-stroke-color:#e3322b]"
              >
                {pad(i)}
              </span>
              <button
                type="button"
                onClick={() => pick(s.title)}
                aria-label={`${actionLabel}: ${s.title}`}
                className="flex size-12 shrink-0 cursor-pointer items-center justify-center border border-white/20 text-white transition-colors duration-300 group-hover:border-sacred group-hover:bg-sacred after:absolute after:inset-0 after:content-['']"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden
                  className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90"
                >
                  <path d="M12 4v16M4 12h16" />
                </svg>
              </button>
            </div>
            <h3 className="mt-12 font-display text-[clamp(1.5rem,2.2vw,2rem)] leading-tight text-white">{s.title}</h3>
            <p className="mt-4 font-sans text-base leading-relaxed text-pretty text-white/65">{s.body}</p>
          </article>
        </li>
      ))}
    </ul>
  );
}
