"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import InView from "../InView";

/* ------------------------------------------------------------------
   Real geography around the base, worked out once at module load: each
   town's bearing and distance from Conroe, drawn to scale on a radar.
------------------------------------------------------------------- */
const S = 600;
const C = S / 2;
const BASE = { lat: 30.3119, lon: -95.4561 }; // Conroe
const TOWNS = [
  { name: "Conroe", lat: 30.3119, lon: -95.4561, anchor: "start" as const, dx: 16, dy: -12 },
  { name: "The Woodlands", lat: 30.1658, lon: -95.4613, anchor: "start" as const, dx: 14, dy: 5 },
  { name: "Montgomery", lat: 30.388, lon: -95.6963, anchor: "middle" as const, dx: 0, dy: -16 },
  { name: "Willis", lat: 30.4249, lon: -95.4799, anchor: "start" as const, dx: 14, dy: 5 },
  { name: "Spring", lat: 30.0799, lon: -95.4172, anchor: "start" as const, dx: 14, dy: 5 },
];
const KM_LAT = 111.0;
const KM_LON = 111.0 * Math.cos((BASE.lat * Math.PI) / 180);
const PX_PER_KM = 9.2;
const round = (n: number) => Math.round(n * 10) / 10;
const POINTS = TOWNS.map((t) => {
  const east = (t.lon - BASE.lon) * KM_LON;
  const north = (t.lat - BASE.lat) * KM_LAT;
  const bearing = ((Math.atan2(east, north) * 180) / Math.PI + 360) % 360;
  return { ...t, x: round(C + east * PX_PER_KM), y: round(C - north * PX_PER_KM), bearing };
});
const RINGS = [80, 160, 240];
const OUTER = 272;
const SWEEP_S = 6;
/** The sweep's wedge: 42° trailing behind its leading edge, which starts at north. */
const WEDGE = (() => {
  const a = (-42 * Math.PI) / 180;
  return `M${C} ${C} L${round(C + OUTER * Math.sin(a))} ${round(C - OUTER * Math.cos(a))} A${OUTER} ${OUTER} 0 0 1 ${C} ${C - OUTER} Z`;
})();

/**
 * Service area as a radar around the base: the rings draw in, a sweep turns
 * clockwise, and each town pings as the sweep passes over it (its delay is
 * its bearing, so the timing is the geography). With a list, the list and
 * the radar are linked: point at a place in either and both light up; the
 * last item (the wider area) lights the outer ring.
 *
 * The radar is a picture of the copy beside it, so it is hidden from screen
 * readers; the copy carries the content. The town names on it are the ones
 * the copy lists.
 */
export default function AreaRadar({
  children,
  listIntro,
  items = [],
  after,
  tone = "paper",
}: {
  children: ReactNode;
  listIntro?: string;
  items?: readonly string[];
  after?: ReactNode;
  tone?: "paper" | "linen";
}) {
  const [active, setActive] = useState<number | null>(null);
  const region = items.length > POINTS.length ? POINTS.length : -1;

  return (
    <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        {children}
        {items.length ? (
          <>
            {listIntro ? <p className="mt-10 font-sans text-sm font-medium tracking-[0.02em] text-ink">{listIntro}</p> : null}
            <InView as="ul" className="mt-4 border-t border-ink/12">
              {items.map((item, i) => (
                <li
                  key={item}
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                  className="gd-slide flex items-center gap-4 border-b border-ink/12 py-3.5 font-sans text-base text-ink sm:text-lg"
                  style={{ "--d": `${i * 80}ms` } as CSSProperties}
                >
                  <span
                    aria-hidden
                    className={`block size-2.5 shrink-0 border transition-all duration-300 ${i === region ? "rounded-full border-dashed" : ""} ${active === i ? "scale-125 border-sacred bg-sacred" : "border-ink/50"}`}
                  />
                  <span className={`transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${active === i ? "translate-x-1.5" : ""}`}>{item}</span>
                </li>
              ))}
            </InView>
          </>
        ) : null}
        {after}
      </div>

      <div className="lg:col-span-7">
        <InView
          rootMargin="0px 0px -15% 0px"
          threshold={0.25}
          className={`relative mx-auto aspect-square w-full max-w-[34rem] ${tone === "linen" ? "bg-paper/60" : "bg-linen/70"}`}
        >
          <svg viewBox={`0 0 ${S} ${S}`} aria-hidden className="absolute inset-0 size-full">
            <defs>
              <linearGradient id="gd-sweep-fill" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#e3322b" stopOpacity="0" />
                <stop offset="1" stopColor="#e3322b" stopOpacity="0.22" />
              </linearGradient>
            </defs>

            {/* Crosshair and rings */}
            <g stroke="rgb(11 11 11 / 0.12)" strokeWidth="1">
              <line x1={C} y1={C - OUTER} x2={C} y2={C + OUTER} />
              <line x1={C - OUTER} y1={C} x2={C + OUTER} y2={C} />
            </g>
            {RINGS.map((r, i) => (
              <circle
                key={r}
                cx={C}
                cy={C}
                r={r}
                pathLength={1}
                fill="none"
                stroke="rgb(11 11 11 / 0.22)"
                strokeWidth="1"
                className="iv-draw"
                style={{ "--d": `${i * 160}ms` } as CSSProperties}
                transform={`rotate(-90 ${C} ${C})`}
              />
            ))}
            <circle
              cx={C}
              cy={C}
              r={OUTER}
              pathLength={region >= 0 && active === region ? undefined : 1}
              fill={region >= 0 && active === region ? "rgb(227 50 43 / 0.05)" : "none"}
              stroke={region >= 0 && active === region ? "#e3322b" : "rgb(11 11 11 / 0.4)"}
              strokeWidth={region >= 0 && active === region ? 1.5 : 1}
              strokeDasharray={region >= 0 && active === region ? "6 6" : undefined}
              data-on={region >= 0 && active === region ? "" : undefined}
              className={`transition-[fill,stroke] duration-300 ${region >= 0 && active === region ? "map-region" : "iv-draw"}`}
              style={{ "--d": "480ms" } as CSSProperties}
              transform={`rotate(-90 ${C} ${C})`}
            />
            {/* Distance ticks on the north axis */}
            <g stroke="rgb(11 11 11 / 0.35)" strokeWidth="1">
              {RINGS.map((r) => (
                <line key={r} x1={C - 5} y1={C - r} x2={C + 5} y2={C - r} />
              ))}
            </g>

            {/* The sweep */}
            <g className="gd-sweep">
              <path d={WEDGE} fill="url(#gd-sweep-fill)" />
              <line x1={C} y1={C} x2={C} y2={C - OUTER} stroke="#e3322b" strokeOpacity="0.55" strokeWidth="1.25" />
            </g>

            {/* Towns: a ping on the sweep, a mark, and the name */}
            {POINTS.map((p, i) => {
              const on = active === i;
              const base = i === 0;
              return (
                <g key={p.name} className="iv-pop" style={{ "--d": `${700 + i * 110}ms` } as CSSProperties} onPointerEnter={() => setActive(i)} onPointerLeave={() => setActive(null)}>
                  {!base ? (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="6"
                      fill="#e3322b"
                      className="gd-ping"
                      style={{ "--at": `${round((p.bearing / 360) * SWEEP_S)}s` } as CSSProperties}
                    />
                  ) : (
                    <circle cx={p.x} cy={p.y} r="11" fill="#e3322b" className="map-pulse" />
                  )}
                  {base ? (
                    <rect x={p.x - 7} y={p.y - 7} width="14" height="14" fill="#e3322b" />
                  ) : (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={on ? 7 : 5}
                      fill={on ? "#e3322b" : "#0b0b0b"}
                      className="transition-[r,fill] duration-300"
                    />
                  )}
                  <text
                    x={p.x + p.dx}
                    y={p.y + p.dy}
                    textAnchor={p.anchor}
                    stroke="#ffffff"
                    strokeWidth="5"
                    paintOrder="stroke"
                    className="fill-ink font-sans text-[15px] tracking-[0.08em] uppercase"
                    fontWeight={on || base ? 600 : 400}
                  >
                    {p.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </InView>
      </div>
    </div>
  );
}
