"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import type { Photo } from "../photos";
import { useMotion } from "./motion";

/**
 * A photograph that pulls back as the reader goes through the section: it
 * starts close in and eases out to the full frame over the section's
 * length, while a red block slides along its lower edge. Scrubbed.
 */
function setup(root: HTMLElement) {
  const section = root.closest("section") ?? root;
  const scrub = { trigger: section, start: "top 80%", end: "bottom 40%", scrub: 0.6 };
  gsap.fromTo(root.querySelector("img"), { scale: 1.32 }, { scale: 1, ease: "none", scrollTrigger: scrub });
  gsap.fromTo(root.querySelector("[data-block]"), { xPercent: 0 }, { xPercent: 260, ease: "none", scrollTrigger: scrub });
}

export default function ZoomImage({ photo, sizes, className = "" }: { photo: Photo; sizes: string; className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null);
  useMotion(ref, setup);
  return (
    <div ref={ref} className={`relative ${className}`}>
      <div className="relative size-full overflow-hidden bg-ink-700">
        <Image src={photo.src} alt={photo.alt} fill sizes={sizes} className="object-cover will-change-transform" />
      </div>
      <span aria-hidden data-block className="absolute -bottom-2 left-0 block h-2 w-1/5 bg-sacred" />
    </div>
  );
}
