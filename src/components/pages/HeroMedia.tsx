"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  /** Frame sizing: aspect ratio and/or height. */
  className?: string;
  objectPosition?: string;
  priority?: boolean;
};

/**
 * Hero photograph. On load the frame unveils upward while the photo settles
 * from a zoom (CSS, .hero-unveil in pages.css, so it plays before
 * hydration). Once hydrated, the photo drifts against the scroll inside its
 * frame for a little depth. The drifting layer is 16% taller than the frame
 * and moves at most ±7% of it, so no edge is ever exposed. Transforms only:
 * the frame's box never changes.
 */
export default function HeroMedia({
  src,
  alt,
  sizes,
  className = "",
  objectPosition = "50% 50%",
  priority = false,
}: Props) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    const layer = layerRef.current;
    if (!frame || !layer) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        layer,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <div ref={frameRef} className={`hero-unveil relative overflow-hidden bg-ink-700 ${className}`}>
      <div ref={layerRef} className="absolute inset-x-0 -top-[8%] -bottom-[8%] will-change-transform">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="hero-unveil-img object-cover"
          style={{ objectPosition }}
        />
      </div>
    </div>
  );
}
