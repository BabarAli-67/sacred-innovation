"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { pad } from "@/lib/page-copy";
import type { Photo } from "./photos";
import { Arrow } from "./primitives";

type Props = {
  items: readonly string[];
  hrefs: readonly string[];
  images: readonly Photo[];
};

/** Gap between the pointer and the preview, in px. */
const OFFSET = 36;

/**
 * The services list as large type, each row linking to that service on
 * /services. Adapted from the "Interactive List Preview" pattern (21st.dev):
 *
 *  - With a mouse, a photo of the service floats beside the pointer, easing
 *    after it, and each new photo opens from its centre over the last.
 *    A soft bar slides to the row in focus and the other rows recede.
 *  - With touch, every row carries its own small photo instead.
 *  - With a keyboard, focusing a row moves the bar and shows its photo at
 *    the row's end.
 *
 * The pointer loop runs only while the preview is still catching up, so the
 * list costs nothing at rest. Previews load only once the list is near the
 * screen on a device that can show them.
 */
export default function ServicesPreviewList({ items, hrefs, images }: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const imgRefs = useRef<(HTMLDivElement | null)[]>([]);
  const motion = useRef({ x: 0, y: 0, tx: 0, ty: 0, raf: 0, z: 1, shown: -1, placed: false, hide: 0 });
  const [active, setActive] = useState<number | null>(null);
  const [armed, setArmed] = useState(false);

  // Load the previews only when they can be used, and only near the screen.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || typeof IntersectionObserver === "undefined") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setArmed(true);
          io.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const m = motion.current;
    return () => {
      if (m.raf) cancelAnimationFrame(m.raf);
      if (m.hide) window.clearTimeout(m.hide);
    };
  }, []);

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const tick = () => {
    const m = motion.current;
    const float = floatRef.current;
    if (!float) return;
    const ease = reduced() ? 1 : 0.15;
    m.x += (m.tx - m.x) * ease;
    m.y += (m.ty - m.y) * ease;
    const lag = m.tx - m.x;
    const tilt = Math.max(-5, Math.min(5, lag * 0.035));
    float.style.transform = `translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
    if (Math.abs(m.tx - m.x) < 0.2 && Math.abs(m.ty - m.y) < 0.2) {
      m.raf = 0;
      return;
    }
    m.raf = requestAnimationFrame(tick);
  };

  /** Point the preview at (px, py), relative to the list, beside the pointer. */
  const aim = (px: number, py: number) => {
    const wrap = wrapRef.current;
    const float = floatRef.current;
    if (!wrap || !float) return;
    const m = motion.current;
    const fw = float.offsetWidth;
    const fh = float.offsetHeight;
    let left = px + OFFSET;
    if (left + fw > wrap.clientWidth) left = px - OFFSET - fw;
    m.tx = left;
    m.ty = Math.max(-fh * 0.25, Math.min(wrap.clientHeight - fh * 0.75, py - fh / 2));
    if (!m.placed) {
      m.x = m.tx;
      m.y = m.ty;
      m.placed = true;
    }
    if (!m.raf) m.raf = requestAnimationFrame(tick);
  };

  const show = (i: number) => {
    const m = motion.current;
    if (m.hide) {
      window.clearTimeout(m.hide);
      m.hide = 0;
    }
    setActive(i);

    // Slide the bar to the row.
    const bar = barRef.current;
    const row = rowRefs.current[i];
    if (bar && row) {
      if (m.shown < 0) bar.style.transition = "none";
      bar.style.height = `${row.offsetHeight}px`;
      bar.style.transform = `translate3d(0, ${row.offsetTop}px, 0)`;
      if (m.shown < 0) {
        void bar.offsetWidth;
        bar.style.transition = "";
      }
    }

    // Open this row's photo over the previous one.
    if (m.shown === i) return;
    m.shown = i;
    const img = imgRefs.current[i];
    if (img) {
      img.removeAttribute("data-on");
      void img.offsetWidth;
      img.style.zIndex = String(++m.z);
      img.setAttribute("data-on", "");
    }
  };

  const hide = () => {
    const m = motion.current;
    setActive(null);
    m.placed = false;
    m.hide = window.setTimeout(() => {
      m.hide = 0;
      m.shown = -1;
      imgRefs.current.forEach((el) => el?.removeAttribute("data-on"));
    }, 400);
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const wrap = wrapRef.current;
    if (!wrap) return;
    const r = wrap.getBoundingClientRect();
    aim(e.clientX - r.left, e.clientY - r.top);
  };

  const onFocusRow = (i: number) => {
    show(i);
    const wrap = wrapRef.current;
    const row = rowRefs.current[i];
    if (!wrap || !row) return;
    aim(wrap.clientWidth * 0.62, row.offsetTop + row.offsetHeight / 2);
  };

  return (
    <div
      ref={wrapRef}
      data-spl-on={active !== null ? "" : undefined}
      className="relative"
      onPointerMove={onPointerMove}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") hide();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide();
      }}
    >
      <ul className="relative border-t border-white/12">
        <span
          ref={barRef}
          aria-hidden
          className="spl-bar pointer-events-none absolute inset-x-0 top-0 border-l-2 border-sacred bg-white/[0.045]"
        />
        {items.map((label, i) => (
          <li
            key={label}
            ref={(el) => {
              rowRefs.current[i] = el;
            }}
            data-active={active === i ? "" : undefined}
            className="spl-row relative border-b border-white/12"
          >
            <Link
              href={hrefs[i]}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") show(i);
              }}
              onFocus={() => onFocusRow(i)}
              className="group/row relative flex items-center gap-4 py-5 pr-1 pl-3 outline-offset-[-2px] sm:gap-8 sm:py-7 lg:py-8"
            >
              <span aria-hidden className="w-7 shrink-0 font-sans text-[0.6875rem] tracking-[0.2em] text-white/40 tabular-nums sm:w-10">
                {pad(i)}
              </span>
              <span className="spl-label flex-1 font-display text-[clamp(1.5rem,3.6vw,3.25rem)] leading-[1.05] text-balance text-white">
                {label}
              </span>
              <span aria-hidden className="spl-thumb relative size-16 shrink-0 overflow-hidden bg-ink-700 sm:size-20">
                <Image src={images[i].src} alt="" fill sizes="80px" className="object-cover" />
              </span>
              <span
                aria-hidden
                className="flex size-10 shrink-0 items-center justify-center border border-white/15 text-white/70 transition-colors duration-300 group-hover/row:border-sacred group-hover/row:bg-sacred group-hover/row:text-white group-focus-visible/row:border-sacred sm:size-12"
              >
                <Arrow className="size-4 -rotate-45 transition-transform duration-300 group-hover/row:rotate-0" />
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Floating preview — fine pointers only (pages.css) */}
      <div
        ref={floatRef}
        aria-hidden
        className="spl-float pointer-events-none absolute top-0 left-0 z-10 aspect-[4/5] w-[clamp(15rem,20vw,20rem)] will-change-transform"
      >
        <div className="relative size-full overflow-hidden bg-ink-700 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)]">
          {armed
            ? images.map((img, i) => (
                <div
                  key={img.src}
                  ref={(el) => {
                    imgRefs.current[i] = el;
                  }}
                  className="spl-img absolute inset-0 overflow-hidden"
                >
                  <Image src={img.src} alt="" fill sizes="20vw" loading="eager" className="object-cover" />
                </div>
              ))
            : null}
        </div>
      </div>
    </div>
  );
}
