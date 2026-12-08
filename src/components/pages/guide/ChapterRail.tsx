"use client";

import { useEffect, useState } from "react";

/**
 * A slim index fixed to the right edge (from 1536px, where the margin beside
 * the text column is wide enough to hold it): one tick per section,
 * the current one long and red, each a link to its section. It appears once
 * the opening has scrolled away. The ticks carry their section's heading as
 * their accessible name; the numbers are decorative.
 */
export default function ChapterRail({ chapters, offset }: { chapters: readonly { id: string; label: string }[]; offset: number }) {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const els = chapters.map((c) => document.getElementById(c.id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(els.indexOf(e.target as HTMLElement));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    // Hide again above the first chapter.
    const onScroll = () => {
      const first = els[0];
      if (first && first.getBoundingClientRect().top > window.innerHeight / 2) setActive(-1);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [chapters]);

  return (
    <nav
      aria-label="Sections"
      data-hidden={active < 0 ? "" : undefined}
      className="gd-rail fixed top-1/2 right-3 z-30 hidden -translate-y-1/2 border border-ink/10 bg-paper/85 px-2 py-3 shadow-[0_18px_40px_-28px_rgb(11_11_11/0.6)] backdrop-blur-md 2xl:block"
    >
      <ol className="flex flex-col gap-1">
        {chapters.map((c, i) => {
          const on = i === active;
          return (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                aria-label={c.label}
                aria-current={on ? "true" : undefined}
                className="group flex h-6 items-center justify-end gap-2 px-1 outline-none focus-visible:ring-2 focus-visible:ring-sacred"
              >
                <span
                  aria-hidden
                  className={`font-sans text-[0.625rem] tracking-[0.12em] tabular-nums transition-opacity duration-300 ${on ? "text-ink opacity-100" : "text-ink/50 opacity-0 group-hover:opacity-100"}`}
                >
                  {String(i + offset).padStart(2, "0")}
                </span>
                <span
                  aria-hidden
                  className={`gd-rail-tick block h-px w-5 ${on ? "scale-x-100 bg-sacred" : "scale-x-50 bg-ink/40 group-hover:scale-x-75 group-hover:bg-ink"}`}
                />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
