import Image from "next/image";
import { Fragment, type CSSProperties } from "react";
import type { Photo } from "../photos";
import { SHELL } from "../primitives";
import HeroScroll from "./HeroScroll";
import { d } from "./parts";

const SHUTTERS = 8;

/**
 * 01 — the opening. A full-bleed photograph opens behind a row of shutters
 * that fold away top and bottom in turn, settling from a zoom; the H1's
 * words then come into focus one after another, and the opening paragraph
 * slides in under a red rule. Dark, and a full screen tall, so the site's
 * transparent navbar reads over it. CSS only up to here (it plays before
 * hydration); once hydrated the shot recedes as the page scrolls.
 */
export default function GuideHero({
  h1,
  paragraph,
  photo,
  total,
}: {
  h1: string;
  paragraph: string;
  photo: Photo;
  total: number;
}) {
  const words = h1.split(" ");
  const after = words.length * 70 + 900;

  return (
    <HeroScroll className="relative isolate min-h-[100svh] overflow-hidden bg-ink text-white">
      <div data-hero-media className="absolute inset-0 -z-10 will-change-transform">
        <div className="gd-hero-img absolute inset-0">
          <Image src={photo.src} alt={photo.alt} fill priority sizes="100vw" className="object-cover" />
        </div>
        {/* Scrims: the copy sits on the darker left and lower edge. */}
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgb(11_11_11/0.92)_0%,rgb(11_11_11/0.78)_38%,rgb(11_11_11/0.35)_72%,rgb(11_11_11/0.2)_100%)]" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgb(11_11_11/0.9)_0%,transparent_45%),linear-gradient(180deg,rgb(11_11_11/0.6)_0%,transparent_28%)]" />
        <div aria-hidden className="gd-shutter absolute inset-0">
          {Array.from({ length: SHUTTERS }, (_, i) => (
            <span key={i} className="block h-full flex-1 bg-ink" style={{ "--i": i } as CSSProperties} />
          ))}
        </div>
      </div>

      <div data-hero-copy className={`${SHELL} flex min-h-[100svh] flex-col justify-end pt-36 pb-14 sm:pb-16 lg:pb-20`}>
        <p aria-hidden className="gd-fade flex items-center gap-3 font-sans text-[0.6875rem] tracking-[0.26em] text-white/60 tabular-nums" style={d(300)}>
          <span className="text-white">01</span>
          <span className="block h-px w-12 bg-sacred" />
          <span>{String(total).padStart(2, "0")}</span>
        </p>

        <h1
          id="page-title"
          className="mt-7 max-w-[15em] font-display text-[clamp(2.375rem,6vw,6rem)] leading-[1.03] text-balance text-white"
        >
          {words.map((w, i) => (
            <Fragment key={i}>
              <span className="gd-focus inline-block" style={{ "--i": i } as CSSProperties}>
                {w}
              </span>
              {i < words.length - 1 ? " " : null}
            </Fragment>
          ))}
        </h1>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7 xl:col-span-6">
            <span aria-hidden className="gd-draw-x block h-px w-20 bg-sacred" style={d(after - 200)} />
            <p
              className="gd-fade mt-6 max-w-[38rem] font-sans text-base leading-relaxed text-pretty text-white/78 sm:text-[1.0625rem]"
              style={d(after)}
            >
              {paragraph}
            </p>
          </div>

          {/* Scroll cue: a point that keeps travelling down a short line. */}
          <div aria-hidden className="hidden justify-end lg:col-span-5 lg:flex">
            <span className="gd-fade relative block h-16 w-px overflow-hidden bg-white/20" style={d(after + 300)}>
              <span className="gd-cue-dot absolute inset-x-0 top-0 block h-1/4 bg-sacred" />
            </span>
          </div>
        </div>
      </div>
    </HeroScroll>
  );
}
