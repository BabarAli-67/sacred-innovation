"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Props = {
  as?: "div" | "ul" | "ol" | "dl" | "li";
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  /** How far inside the viewport the box must come before it plays. */
  rootMargin?: string;
  threshold?: number;
};

/**
 * Sets data-inview="true" on its box the first time the box comes into view,
 * once. The animations hang off that attribute in CSS (.iv-* in pages.css),
 * and their hidden "before" state only applies while scripting is on and
 * reduced motion is off, so without either the content is simply shown.
 *
 * A box already scrolled past when the observer starts (a deep link, a
 * restored scroll position) is marked straight away.
 */
export default function InView({
  as: Tag = "div",
  className,
  style,
  children,
  rootMargin = "0px 0px -12% 0px",
  threshold = 0.12,
}: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setSeen(true), 0);
      return () => window.clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.bottom < 0)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, threshold]);

  return (
    <Tag ref={ref as never} data-inview={seen ? "true" : "false"} className={className} style={style}>
      {children}
    </Tag>
  );
}
