import type { CSSProperties } from "react";
import type { LinkRule } from "@/lib/page-copy";
import InView from "../InView";
import { photos } from "../photos";
import { Eyebrow, Linked, SHELL } from "../primitives";
import { Blocks } from "./Blocks";
import type { Block, PhotoKey } from "./content";
import IntroCollage from "./IntroCollage";
import ScrollStatement from "./ScrollStatement";
import SpotCard from "./SpotCard";
import Words from "./Words";

type Copy = { rules: readonly LinkRule[]; emphasis: readonly string[] };

/** The copy after the statement, in order: paragraphs gathered into card grids, bold lines as callouts. */
type Run = { cards: string[] } | { callout: string } | { block: Block };

function toRuns(blocks: readonly Block[]) {
  const out: Run[] = [];
  for (const b of blocks) {
    const last = out[out.length - 1];
    if ("p" in b) {
      if (last && "cards" in last) last.cards.push(b.p);
      else out.push({ cards: [b.p] });
    } else if ("strong" in b) out.push({ callout: b.strong });
    else out.push({ block: b });
  }
  return out;
}

function Cards({ items, rules, emphasis }: { items: readonly string[] } & Copy) {
  // Two columns; an odd one out at the end takes the full width.
  const odd = items.length % 2 === 1;
  return (
    <InView as="ul" className="grid gap-3 sm:grid-cols-2">
      {items.map((text, k) => (
        <SpotCard
          key={k}
          className={[
            "iv-rise border border-ink/[0.08] bg-linen p-7 transition-[border-color] duration-500 hover:border-ink/20 sm:p-8 lg:p-9",
            odd && k === items.length - 1 ? "sm:col-span-2" : "",
          ].join(" ")}
          style={{ "--d": `${k * 110}ms` } as CSSProperties}
        >
          {/* Red edge that draws across on hover */}
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-sacred transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
          />
          <span aria-hidden className="flex items-center gap-3">
            <span className="block size-1.5 bg-sacred" />
            <span className="block h-px w-14 origin-left scale-x-[0.55] bg-ink/25 transition-[scale,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-hover:bg-sacred" />
          </span>
          <p className="mt-7 font-sans text-base leading-relaxed text-pretty text-ink/75 sm:text-[1.0625rem]">
            <Linked text={text} rules={rules} emphasis={emphasis} />
          </p>
        </SpotCard>
      ))}
    </InView>
  );
}

function Callout({ text, rules, emphasis }: { text: string } & Copy) {
  return (
    <div data-reveal className="relative isolate overflow-hidden bg-ink p-8 text-white sm:p-10 lg:p-12">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(32rem_18rem_at_100%_0%,rgb(227_50_43/0.22),transparent_70%)]"
      />
      <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-sacred" />
      <p className="font-display text-[clamp(1.375rem,2.1vw,1.875rem)] leading-[1.22] text-balance">
        <strong className="font-normal">
          <Linked text={text} rules={rules} tone="dark" emphasis={emphasis} />
        </strong>
      </p>
    </div>
  );
}

/**
 * Section 02, between the hero and the document's sections: an editorial
 * spread. A photo collage anchors the left (sticky from 1024px) while, on
 * the right, the opening paragraph is set large and lights up word by word
 * on scroll beside a red progress rail. The rest of the opening copy
 * follows as bordered cards, and a bold line as a dark callout. The site's
 * hairline column grid runs on from the hero behind it.
 */
export default function Intro({
  blocks,
  photos: [mainKey, insetKey],
  rules,
  emphasis,
}: { blocks: readonly Block[]; photos: readonly [PhotoKey, PhotoKey] } & Copy) {
  const [first, ...rest] = blocks;
  const statement = first && "p" in first ? first.p : null;
  const runs = toRuns(statement === null ? blocks : rest);
  const more = runs.length > 0;

  return (
    <div className="relative isolate overflow-x-clip bg-paper text-ink">
      {/* Hairline columns, continuing the hero's grid. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className={`${SHELL} grid h-full grid-cols-4 lg:grid-cols-12`}>
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              className={[
                "border-l border-ink/[0.05]",
                i >= 4 ? "hidden lg:block" : "",
                i === 11 ? "border-r" : "",
              ].join(" ")}
            />
          ))}
        </div>
      </div>

      <div className={`${SHELL} py-24 lg:py-36`}>
        {/* Section marker, with a rule that draws across to a red point. */}
        <InView className="flex items-center gap-5">
          <Eyebrow index="02" />
          <span aria-hidden className="iv-grow-x block h-px flex-1 bg-ink/15" style={{ "--d": "120ms" } as CSSProperties} />
          <span aria-hidden className="iv-pop block size-1.5 bg-sacred" style={{ "--d": "1400ms" } as CSSProperties} />
        </InView>

        <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-x-16 lg:gap-y-16">
          {statement !== null ? (
            <div className={`lg:col-span-7 lg:col-start-6 lg:row-start-1 ${more ? "" : "lg:self-center"}`}>
              <ScrollStatement className="font-display text-[clamp(1.5rem,2.4vw,2.375rem)] leading-[1.24] text-pretty">
                <Words text={statement} rules={rules} emphasis={emphasis} />
              </ScrollStatement>
            </div>
          ) : null}

          <div className={`lg:col-span-5 lg:col-start-1 lg:row-start-1 ${more ? "lg:row-span-2" : ""}`}>
            <div className="lg:sticky lg:top-28">
              <IntroCollage main={photos[mainKey]} inset={photos[insetKey]} />
            </div>
          </div>

          {more ? (
            <div className="flex flex-col gap-3 lg:col-span-7 lg:col-start-6 lg:row-start-2 lg:pl-10">
              {runs.map((run, i) =>
                "cards" in run ? (
                  <Cards key={i} items={run.cards} rules={rules} emphasis={emphasis} />
                ) : "callout" in run ? (
                  <Callout key={i} text={run.callout} rules={rules} emphasis={emphasis} />
                ) : (
                  <div key={i}>
                    <Blocks blocks={[run.block]} rules={rules} emphasis={emphasis} />
                  </div>
                ),
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
