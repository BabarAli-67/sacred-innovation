import type { CSSProperties } from "react";
import { splitLabel } from "@/lib/page-copy";
import InView from "../InView";
import { SHELL } from "../primitives";
import { partition, type GuideSection } from "./content";
import { body, d, dark, Heading, Marker, Rich, Shell, type Bg, type Copy } from "./parts";
import StackCards from "./StackCards";

type Card = { title: string; titleIsLabel: boolean; paragraphs: string[] };

/** The section's cards: its H3s with their copy, or its "Label: text" paragraphs. */
function cardsOf(section: GuideSection) {
  const { before, subs, after } = partition(section.blocks);
  if (subs.length) {
    const cards: Card[] = subs.map((s) => ({
      title: s.sub,
      titleIsLabel: false,
      paragraphs: s.blocks.filter((b): b is { p: string } => "p" in b).map((b) => b.p),
    }));
    return { before, cards, after };
  }
  const defsAt = section.blocks.findIndex((b) => "defs" in b);
  const defs = section.blocks[defsAt] as { defs: string[] };
  return {
    before: section.blocks.slice(0, defsAt),
    cards: defs.defs.map((text) => ({ title: text, titleIsLabel: true, paragraphs: [] }) as Card),
    after: section.blocks.slice(defsAt + 1),
  };
}

/**
 * Factors as a deck: the heading and its lead-in stay put on the left while,
 * on the right, the cards stick one over another as the page scrolls (the
 * card beneath shrinking back). Below 1024px they are a plain column.
 */
export default function Stack({
  section,
  id,
  index,
  total,
  bg,
  copy,
}: {
  section: GuideSection;
  id: string;
  index: number;
  total: number;
  bg: Bg;
  copy: Copy;
}) {
  const { before, cards, after } = cardsOf(section);
  const card = bg === "linen" ? "bg-paper" : "bg-linen";

  return (
    <Shell id={id} bg={bg}>
      <div className={`${SHELL} py-24 lg:py-36`}>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Marker index={index} total={total} bg={bg} />
              <Heading id={`${id}-heading`} text={section.heading} bg={bg} className="mt-8" />
              {before.map((b, i) =>
                "p" in b ? (
                  <InView key={i}>
                    <p className={`gd-curtain mt-7 font-sans text-base leading-relaxed text-pretty sm:text-lg ${body(bg)}`} style={d(200 + i * 120)}>
                      <Rich text={b.p} copy={copy} tone={dark(bg) ? "dark" : "light"} />
                    </p>
                  </InView>
                ) : null,
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <StackCards>
              {cards.map((c, i) => {
                const label = c.titleIsLabel ? splitLabel(c.title) : null;
                return (
                  <article
                    key={c.title}
                    data-card
                    className="mb-4 lg:sticky lg:mb-[28vh] lg:last:mb-0"
                    style={{ top: `calc(7rem + ${i * 1.5}rem)` } as CSSProperties}
                  >
                    <div
                      data-card-inner
                      className={`relative isolate overflow-hidden border border-ink/10 p-8 shadow-[0_-24px_48px_-36px_rgb(11_11_11/0.45)] will-change-transform sm:p-10 lg:min-h-[20rem] lg:p-12 ${card}`}
                    >
                      <span aria-hidden data-card-shade className={`pointer-events-none absolute inset-0 z-10 opacity-0 ${card}`} />
                      <div aria-hidden className="flex items-start justify-between gap-6">
                        <span className="font-display text-[clamp(3.5rem,6vw,5.5rem)] leading-[0.8] text-sacred/90 tabular-nums">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="mt-2 flex gap-1">
                          {cards.map((_, k) => (
                            <span key={k} className={`block h-1 w-5 ${k <= i ? "bg-ink" : "bg-ink/15"}`} />
                          ))}
                        </span>
                      </div>
                      {label ? (
                        <p className="mt-10 font-sans text-base leading-relaxed text-pretty text-ink/72 sm:text-lg">
                          <strong className="mb-3 block font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-tight font-normal text-ink">
                            {label.label}
                            <span className="text-sacred">:</span>
                          </strong>
                          <Rich text={label.rest} copy={copy} />
                        </p>
                      ) : (
                        <>
                          <h3 className="mt-10 font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-tight text-balance text-ink">
                            {c.title}
                          </h3>
                          {c.paragraphs.map((p) => (
                            <p key={p} className="mt-4 font-sans text-base leading-relaxed text-pretty text-ink/72 sm:text-lg">
                              <Rich text={p} copy={copy} />
                            </p>
                          ))}
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </StackCards>

            {after.map((b, i) =>
              "p" in b ? (
                <InView key={i} className="mt-12 lg:mt-16">
                  <p className="gd-slide flex gap-5 font-sans text-base leading-relaxed text-pretty sm:text-lg" style={d(100)}>
                    <span aria-hidden className="mt-3 block h-px w-10 shrink-0 bg-sacred" />
                    <span className={dark(bg) ? "text-white" : "text-ink"}>
                      <Rich text={b.p} copy={copy} tone={dark(bg) ? "dark" : "light"} />
                    </span>
                  </p>
                </InView>
              ) : null,
            )}
          </div>
        </div>
      </div>
    </Shell>
  );
}
