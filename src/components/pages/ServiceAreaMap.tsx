"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* ------------------------------------------------------------------
   Real geography, projected once at module load.
   Coordinates are the town centres; x is scaled by cos(latitude) so the
   distances are true to life at this latitude (an equirectangular view).
------------------------------------------------------------------- */
const W = 600;
const H = 720;
const TOWNS = [
  { lat: 30.3119, lon: -95.4561, label: "end" as const }, // Conroe — the base
  { lat: 30.1658, lon: -95.4613, label: "end" as const }, // The Woodlands
  { lat: 30.388, lon: -95.6963, label: "below" as const }, // Montgomery
  { lat: 30.4249, lon: -95.4799, label: "end" as const }, // Willis
  { lat: 30.0799, lon: -95.4172, label: "start" as const }, // Spring
];
const LAT_N = Math.max(...TOWNS.map((t) => t.lat));
const LAT_S = Math.min(...TOWNS.map((t) => t.lat));
const LON_W = Math.min(...TOWNS.map((t) => t.lon));
const LON_E = Math.max(...TOWNS.map((t) => t.lon));
const K = Math.cos((((LAT_N + LAT_S) / 2) * Math.PI) / 180);
const SCALE = 1500; // px per degree of latitude
const SPAN_X = (LON_E - LON_W) * K * SCALE;
const SPAN_Y = (LAT_N - LAT_S) * SCALE;
const OX = (W - SPAN_X) / 2;
const OY = (H - SPAN_Y) / 2;
const round = (n: number) => Math.round(n * 10) / 10;
const POINTS = TOWNS.map((t) => ({
  x: round(OX + (t.lon - LON_W) * K * SCALE),
  y: round(OY + (LAT_N - t.lat) * SCALE),
  label: t.label,
}));
const HUB = POINTS[0];
/** Gently bowed route from Conroe to each town. */
const ROUTES = POINTS.slice(1).map((p) => {
  const mx = (HUB.x + p.x) / 2;
  const my = (HUB.y + p.y) / 2;
  const dx = p.x - HUB.x;
  const dy = p.y - HUB.y;
  const bow = 0.18;
  return `M${HUB.x} ${HUB.y} Q${round(mx - dy * bow)} ${round(my + dx * bow)} ${p.x} ${p.y}`;
});
/** The wider North Houston area: an ellipse around every town. */
const REGION = { cx: W / 2, cy: H / 2, rx: round(SPAN_X / 2 + 70), ry: round(SPAN_Y / 2 + 62) };

type Props = {
  /** Section heading and body, rendered by the page. */
  children: ReactNode;
  /** The short line that introduces the list; empty when the body already does. */
  listIntro: string;
  /** The six service-area bullets, in document order: five towns, then the wider area. */
  items: readonly string[];
  outro: ReactNode;
  /** Further paragraphs after the outro. */
  after?: ReactNode;
  /**
   * The five map labels (Conroe first, then The Woodlands, Montgomery,
   * Willis, Spring). Defaults to the list items without ", TX" / ", Texas".
   */
  names?: readonly string[];
  tone?: "linen" | "paper";
};

/**
 * Service area, drawn to scale: Conroe at the centre, routes drawn out to The
 * Woodlands, Montgomery, Willis and Spring as the map scrolls into view, and
 * the wider North Houston area as a ring around them. The list and the map
 * are linked — point at a town in either and both light up.
 *
 * The map is a picture of the list, so it is hidden from screen readers; the
 * list carries the content. Nothing about it depends on hover.
 */
export default function ServiceAreaMap({ children, listIntro, items, outro, after, names: labels, tone = "linen" }: Props) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const [drawn, setDrawn] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = mapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setDrawn(true), 0);
      return () => window.clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting || e.boundingClientRect.bottom < 0)) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const regionIndex = items.length - 1;
  const names = labels ?? items.slice(0, POINTS.length).map((s) => s.replace(/, (TX|Texas)$/, ""));

  return (
    <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        {children}

        {listIntro ? (
          <p data-reveal className="mt-10 font-sans text-sm font-medium tracking-[0.02em] text-ink">
            {listIntro}
          </p>
        ) : null}
        <ul className={`${listIntro ? "mt-4" : "mt-10"} border-t border-ink/12`} onPointerLeave={() => setActive(null)}>
          {items.map((item, i) => (
            <li
              key={item}
              data-reveal
              onPointerEnter={() => setActive(i)}
              className="group/area flex items-center gap-4 border-b border-ink/12 py-3.5 font-sans text-base text-ink sm:text-lg"
            >
              <span
                aria-hidden
                className={[
                  "relative block size-2.5 shrink-0 transition-all duration-300",
                  i === regionIndex ? "rounded-full border border-dashed border-ink/50" : "bg-ink/25",
                  active === i ? "scale-125 !border-sacred bg-sacred" : "",
                ].join(" ")}
              />
              <span
                className={`transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${active === i ? "translate-x-1.5" : ""}`}
              >
                {item}
              </span>
            </li>
          ))}
        </ul>
        <p data-reveal className="mt-8 font-sans text-base leading-relaxed text-pretty text-ink/70">
          {outro}
        </p>
        {after}
      </div>

      <div className="lg:col-span-7">
        <div
          ref={mapRef}
          data-inview={drawn ? "true" : "false"}
          className={`relative mx-auto aspect-[5/6] w-full max-w-[34rem] ${tone === "linen" ? "bg-paper/50" : "bg-linen/70"}`}
        >
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="absolute inset-0 size-full" onPointerLeave={() => setActive(null)}>
            {/* Survey grid */}
            <g stroke="rgb(11 11 11 / 0.07)" strokeWidth="1">
              {Array.from({ length: 9 }, (_, i) => (
                <line key={`v${i}`} x1={(i + 1) * 60} y1="0" x2={(i + 1) * 60} y2={H} />
              ))}
              {Array.from({ length: 11 }, (_, i) => (
                <line key={`h${i}`} x1="0" y1={(i + 1) * 60} x2={W} y2={(i + 1) * 60} />
              ))}
            </g>

            {/* The wider North Houston area */}
            <g className="iv-pop" style={{ "--d": "0ms" } as CSSProperties}>
              <ellipse
                {...REGION}
                fill={active === regionIndex ? "rgb(227 50 43 / 0.06)" : "rgb(11 11 11 / 0.02)"}
                stroke={active === regionIndex ? "#e3322b" : "rgb(11 11 11 / 0.35)"}
                strokeWidth={active === regionIndex ? 1.5 : 1}
                strokeDasharray="6 6"
                data-on={active === regionIndex ? "" : undefined}
                className="map-region transition-[fill,stroke] duration-300"
                onPointerEnter={() => setActive(regionIndex)}
              />
            </g>

            {/* Routes out of Conroe: drawn in once, then a red copy on top
                lights up for the town being pointed at (or all of them for
                Conroe itself). */}
            {ROUTES.map((d, r) => (
              <g key={d}>
                <path
                  d={d}
                  pathLength={1}
                  fill="none"
                  stroke="rgb(11 11 11 / 0.45)"
                  strokeWidth="1.25"
                  className="iv-draw"
                  style={{ "--d": `${250 + r * 180}ms` } as CSSProperties}
                />
                <path
                  d={d}
                  fill="none"
                  stroke="#e3322b"
                  strokeWidth="2"
                  className={`transition-opacity duration-300 ${drawn && (active === r + 1 || active === 0) ? "opacity-100" : "opacity-0"}`}
                />
              </g>
            ))}

            {/* Towns */}
            {POINTS.map((p, i) => {
              const hub = i === 0;
              const on = active === i;
              const size = hub ? 16 : 12;
              const anchor = hub ? "start" : p.label === "below" ? "middle" : p.label;
              const lx = hub ? p.x + 22 : p.label === "end" ? p.x - 18 : p.label === "start" ? p.x + 18 : p.x;
              const ly = p.label === "below" ? p.y + 32 : p.y + 5;
              return (
                <g key={i} onPointerEnter={() => setActive(i)}>
                  {hub ? <circle cx={p.x} cy={p.y} r="12" fill="#e3322b" className="map-pulse" /> : null}
                  {/* Generous invisible hit area */}
                  <circle cx={p.x} cy={p.y} r="24" fill="transparent" />
                  <g className="iv-pop" style={{ "--d": `${hub ? 0 : 450 + (i - 1) * 180}ms` } as CSSProperties}>
                    <rect
                      x={p.x - size / 2}
                      y={p.y - size / 2}
                      width={size}
                      height={size}
                      fill={hub || on ? "#e3322b" : "#0b0b0b"}
                      className="origin-center transition-[fill,rotate] duration-300 [transform-box:fill-box]"
                      style={{ rotate: on ? "45deg" : "0deg" }}
                    />
                  </g>
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={anchor}
                    className="iv-rise fill-ink font-sans text-[15px] tracking-[0.14em] uppercase"
                    fontWeight={hub || on ? 600 : 400}
                    style={{ "--d": `${hub ? 100 : 600 + (i - 1) * 180}ms` } as CSSProperties}
                  >
                    {names[i]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
