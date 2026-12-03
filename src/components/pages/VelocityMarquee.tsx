"use client";

import { useEffect, useRef } from "react";

/** Resting speed, px per second. */
const BASE = 46;

/**
 * The ten service names as a slow band of display type that answers the
 * scroll: it speeds up and leans with the reader's scroll speed, and turns to
 * follow the scroll direction. Decorative (the services are listed in full
 * below), so it is hidden from screen readers. It only runs while on screen,
 * and stays still for reduced motion.
 */
export default function VelocityMarquee({ items }: { items: readonly string[] }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let width = 0;
    let x = 0;
    let dir = -1;
    let boost = 0;
    let raf = 0;
    let last = 0;
    let lastY = window.scrollY;

    const measure = () => {
      width = (track.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
    };
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(track);

    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      if (dy !== 0) dir = dy > 0 ? -1 : 1;
      const target = Math.min((Math.abs(dy) / dt) * 0.55, 1400);
      boost += (target - boost) * Math.min(1, dt * (target > boost ? 10 : 3));
      if (width > 0) {
        x += dir * (BASE + boost) * dt;
        if (x <= -width) x += width;
        if (x > 0) x -= width;
      }
      const lean = Math.max(-7, Math.min(7, -dir * boost * 0.006));
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) skewX(${lean.toFixed(2)}deg)`;
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf) return;
      last = 0;
      lastY = window.scrollY;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) start();
        else stop();
      });
      io.observe(root);
    } else {
      start();
    }

    return () => {
      stop();
      io?.disconnect();
      ro?.disconnect();
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden className="relative overflow-hidden border-y border-white/10 py-7 lg:py-9">
      <div ref={trackRef} className="flex w-max will-change-transform">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {items.map((title, i) => (
              <span key={title} className="flex items-center">
                <span
                  className={[
                    "px-7 font-display text-[clamp(2.25rem,5.4vw,5.25rem)] leading-[1.1] whitespace-nowrap lg:px-10",
                    i % 2 ? "text-transparent [-webkit-text-stroke:1px_rgb(255_255_255/0.5)]" : "text-white",
                  ].join(" ")}
                >
                  {title}
                </span>
                <span className="block size-2.5 shrink-0 bg-sacred" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
