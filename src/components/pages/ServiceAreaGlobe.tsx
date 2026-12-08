"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import InView from "./InView";

/* ------------------------------------------------------------------
   A wireframe globe, worked out once at module load. Meridians and
   parallels sit in a group tilted like the earth's axis; the country is a
   dashed region on the globe's face with the base marked inside it.
------------------------------------------------------------------- */
const W = 600;
const H = 720;
const CX = 300;
const CY = 372;
const R = 210;
const TILT = -18;
const round = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** An ellipse as a path, so it can carry pathLength and draw in. */
const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${round(cx - rx)} ${round(cy)} A${round(rx)} ${round(ry)} 0 1 0 ${round(cx + rx)} ${round(cy)} A${round(rx)} ${round(ry)} 0 1 0 ${round(cx - rx)} ${round(cy)}`;

const OUTLINE = ellipse(CX, CY, R, R);
const MERIDIANS = [`M${CX} ${CY - R} L${CX} ${CY + R}`, ...[30, 60].map((d) => ellipse(CX, CY, R * Math.sin(rad(d)), R))];
const PARALLELS = [-55, -25, 0, 25, 55].map((d) => {
  const a = R * Math.cos(rad(d));
  return ellipse(CX, CY - R * Math.sin(rad(d)), a, a * 0.2);
});
const ORBIT = ellipse(CX, CY, 286, 76);

/** The country region, in the tilted group's own coordinates. */
const REGION = { cx: CX - 62, cy: CY - 84, rx: 80, ry: 50 };
/** Where the region's centre lands once the group is tilted (for its label). */
const tilted = (x: number, y: number) => {
  const dx = x - CX;
  const dy = y - CY;
  const c = Math.cos(rad(TILT));
  const s = Math.sin(rad(TILT));
  return { x: round(CX + dx * c - dy * s), y: round(CY + dx * s + dy * c) };
};
const REGION_AT = tilted(REGION.cx, REGION.cy);

type Props = {
  /** Section heading and body, rendered by the page. */
  children: ReactNode;
  /** The short line that introduces the list. */
  listIntro: string;
  /** The service-area bullets, in document order: the widest reach, then the country. */
  items: readonly string[];
  outro: ReactNode;
  tone?: "linen" | "paper";
};

/**
 * Service area as a reach diagram, for a list that names the world and a
 * country rather than towns: a wireframe globe draws itself in as the
 * section scrolls into view, the country appears as a dashed region on its
 * face with the base pulsing inside it, and a point circles the globe on an
 * orbit. The list and the drawing are linked, as on the town map: point at
 * an item in either and both light up. The labels are the list's own words.
 *
 * The drawing is a picture of the list, so it is hidden from screen
 * readers; the list carries the content. Nothing depends on hover.
 */
export default function ServiceAreaGlobe({ children, listIntro, items, outro, tone = "linen" }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const world = active === 0;
  const country = active === 1;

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
                  "relative block size-2.5 shrink-0 rounded-full border transition-all duration-300",
                  i === 0 ? "border-ink/50" : "border-dashed border-ink/50",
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
      </div>

      <div className="lg:col-span-7">
        <InView
          rootMargin="0px 0px -15% 0px"
          threshold={0.25}
          className={`relative mx-auto aspect-[5/6] w-full max-w-[34rem] ${tone === "linen" ? "bg-paper/50" : "bg-linen/70"}`}
        >
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="absolute inset-0 size-full" onPointerLeave={() => setActive(null)}>
            {/* Survey grid, as on the town map */}
            <g stroke="rgb(11 11 11 / 0.07)" strokeWidth="1">
              {Array.from({ length: 9 }, (_, i) => (
                <line key={`v${i}`} x1={(i + 1) * 60} y1="0" x2={(i + 1) * 60} y2={H} />
              ))}
              {Array.from({ length: 11 }, (_, i) => (
                <line key={`h${i}`} x1="0" y1={(i + 1) * 60} x2={W} y2={(i + 1) * 60} />
              ))}
            </g>

            {/* Orbit, and the point travelling round it */}
            <g transform={`rotate(-10 ${CX} ${CY})`}>
              <path
                d={ORBIT}
                pathLength={1}
                fill="none"
                stroke="rgb(11 11 11 / 0.3)"
                strokeWidth="1"
                className="iv-draw"
                style={{ "--d": "900ms" } as CSSProperties}
              />
              <g className="globe-dot iv-rise" style={{ "--d": "1500ms" } as CSSProperties}>
                <circle r="4.5" fill="#e3322b">
                  <animateMotion dur="18s" repeatCount="indefinite" path={ORBIT} />
                </circle>
              </g>
            </g>

            {/* The world: the globe's outline, then its lines */}
            <path
              d={OUTLINE}
              pathLength={1}
              fill={world ? "rgb(227 50 43 / 0.04)" : "rgb(255 255 255 / 0.55)"}
              stroke={world ? "#e3322b" : "rgb(11 11 11 / 0.5)"}
              strokeWidth={world ? 1.75 : 1.25}
              className="iv-draw transition-[fill,stroke] duration-300"
              style={{ "--d": "0ms" } as CSSProperties}
              onPointerEnter={() => setActive(0)}
            />
            <g
              transform={`rotate(${TILT} ${CX} ${CY})`}
              fill="none"
              stroke={world ? "rgb(227 50 43 / 0.45)" : "rgb(11 11 11 / 0.2)"}
              strokeWidth="1"
              className="pointer-events-none transition-[stroke] duration-300"
            >
              {PARALLELS.map((d, i) => (
                <path key={d} d={d} pathLength={1} className="iv-draw" style={{ "--d": `${200 + i * 90}ms` } as CSSProperties} />
              ))}
              {MERIDIANS.map((d, i) => (
                <path key={d} d={d} pathLength={1} className="iv-draw" style={{ "--d": `${450 + i * 120}ms` } as CSSProperties} />
              ))}
            </g>

            {/* The country, with the base inside it */}
            <g transform={`rotate(${TILT} ${CX} ${CY})`}>
              <g className="iv-pop" style={{ "--d": "1100ms" } as CSSProperties}>
                <ellipse
                  {...REGION}
                  fill={country ? "rgb(227 50 43 / 0.08)" : "rgb(11 11 11 / 0.03)"}
                  stroke={country ? "#e3322b" : "rgb(11 11 11 / 0.45)"}
                  strokeWidth={country ? 1.5 : 1}
                  strokeDasharray="6 6"
                  data-on={country ? "" : undefined}
                  className="map-region transition-[fill,stroke] duration-300"
                  onPointerEnter={() => setActive(1)}
                />
              </g>
              <circle cx={REGION.cx} cy={REGION.cy} r="11" fill="#e3322b" className="map-pulse pointer-events-none" />
              <g className="iv-pop pointer-events-none" style={{ "--d": "1250ms" } as CSSProperties}>
                <rect x={REGION.cx - 7} y={REGION.cy - 7} width="14" height="14" fill="#e3322b" />
              </g>
            </g>

            {/* Labels: the list's own words */}
            {items[0] ? (
              <text
                x={CX}
                y={CY - R - 34}
                textAnchor="middle"
                className="iv-rise fill-ink font-sans text-[15px] tracking-[0.14em] uppercase"
                fontWeight={world ? 600 : 400}
                style={{ "--d": "1300ms" } as CSSProperties}
                onPointerEnter={() => setActive(0)}
              >
                {items[0]}
              </text>
            ) : null}
            {items[1] ? (
              <text
                x={REGION_AT.x + 20}
                y={REGION_AT.y + 80}
                textAnchor="middle"
                stroke="#ffffff"
                strokeWidth="6"
                paintOrder="stroke"
                className="iv-rise fill-ink font-sans text-[15px] tracking-[0.14em] uppercase"
                fontWeight={country ? 600 : 400}
                style={{ "--d": "1450ms" } as CSSProperties}
                onPointerEnter={() => setActive(1)}
              >
                {items[1]}
              </text>
            ) : null}
          </svg>
        </InView>
      </div>
    </div>
  );
}
