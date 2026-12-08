"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import type { Photo } from "../photos";
import { useMotion } from "./motion";

/**
 * A photograph that opens from a narrow vertical slit to its full width as
 * it scrolls up the screen, the picture inside easing back from a zoom as
 * the slit widens. Scrubbed to the scroll, so it opens exactly as fast as
 * the reader moves. With reduced motion it is simply open.
 */
function setup(root: HTMLElement) {
  const scrub = { trigger: root, start: "top 90%", end: "top 30%", scrub: 0.5 };
  gsap.fromTo(root, { clipPath: "inset(0% 40% 0% 40%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: scrub });
  gsap.fromTo(root.querySelector("img"), { scale: 1.35 }, { scale: 1, ease: "none", scrollTrigger: scrub });
}

export default function SlitImage({ photo, sizes, className = "" }: { photo: Photo; sizes: string; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useMotion(ref, setup);
  return (
    <div ref={ref} className={`relative overflow-hidden bg-ink-700 ${className}`}>
      <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover will-change-transform" />
    </div>
  );
}
