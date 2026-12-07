"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ImageReveal from "@/components/ui/image-reveal";
import InView from "../InView";
import type { Photo } from "../photos";

/**
 * The opening section's visual anchor: a tall photograph, a smaller one
 * pinned over its lower corner in a white mount, and a block of the brand
 * red behind the top corner, with crop marks framing the main photo as on a
 * drawing. The red block grows in first, the photos sweep open over it
 * (ImageReveal), and once on screen the three layers drift apart slightly
 * as the page scrolls, for depth. Transforms only; reduced motion keeps
 * everything still.
 */
export default function IntroCollage({ main, inset }: { main: Photo; inset: Photo }) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const scrub = { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.6 };
      gsap.fromTo("[data-drift=inset]", { yPercent: 12 }, { yPercent: -12, ease: "none", scrollTrigger: scrub });
      gsap.fromTo("[data-drift=block]", { yPercent: -14 }, { yPercent: 14, ease: "none", scrollTrigger: scrub });
    }, root);
    return () => ctx.revert();
  }, []);

  const mark = "pointer-events-none absolute size-3 border-ink/45";

  return (
    <InView>
      <div ref={ref} className="relative pr-[14%] pb-[18%]">
        {/* Red block behind the top-left corner */}
        <div aria-hidden data-drift="block" className="absolute -top-4 -left-4 h-[46%] w-[40%] sm:-top-5 sm:-left-5">
          <span className="iv-grow-y block size-full bg-sacred" />
        </div>

        <div className="relative">
          <ImageReveal
            src={main.src}
            alt={main.alt}
            sizes="(min-width: 1440px) 480px, (min-width: 1024px) 34vw, 86vw"
            className="aspect-square sm:aspect-[5/4] lg:aspect-auto lg:h-[min(34rem,60vh)]"
          />
          {/* Crop marks */}
          <span aria-hidden className={`${mark} iv-rise -top-3 -right-3 border-t border-r`} style={{ "--d": "900ms" } as CSSProperties} />
          <span aria-hidden className={`${mark} iv-rise -bottom-3 -left-3 border-b border-l`} style={{ "--d": "1000ms" } as CSSProperties} />
        </div>

        {/* Inset photo in a white mount, over the lower-right corner */}
        <div data-drift="inset" className="absolute right-0 bottom-0 w-[50%]">
          <div className="bg-paper p-1.5 shadow-[0_30px_60px_-28px_rgb(11_11_11/0.5)] sm:p-2">
            <ImageReveal
              src={inset.src}
              alt={inset.alt}
              sizes="(min-width: 1440px) 260px, (min-width: 1024px) 18vw, 44vw"
              className="aspect-[4/3]"
            />
          </div>
        </div>
      </div>
    </InView>
  );
}
