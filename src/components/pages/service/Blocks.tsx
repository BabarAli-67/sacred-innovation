import type { CSSProperties } from "react";
import { splitLabel, type LinkRule } from "@/lib/page-copy";
import InView from "../InView";
import { LEAD, Linked } from "../primitives";
import { splitStep, type Block } from "./content";

export type Tone = "light" | "dark";

export const toneText = { light: "text-ink/70", dark: "text-white/70" } as const;
const toneInk = { light: "text-ink", dark: "text-white" } as const;
const toneRule = { light: "border-ink/12", dark: "border-white/12" } as const;

type Copy = { tone?: Tone; rules?: readonly LinkRule[]; emphasis?: readonly string[] };

/** The small line that introduces a list ("Popular considerations include:"). */
export function ListIntro({ text, tone = "light", rules, className = "" }: { text: string; className?: string } & Copy) {
  return (
    <p data-reveal className={`font-sans text-sm font-medium tracking-[0.02em] ${toneInk[tone]} ${className}`}>
      <Linked text={text} rules={rules} tone={tone} />
    </p>
  );
}

/** Bullets as chips that rise in one after another as the list comes into view. */
export function Chips({ items, tone = "light", className = "" }: { items: readonly string[]; tone?: Tone; className?: string }) {
  return (
    <InView as="ul" className={`flex flex-wrap gap-2 ${className}`}>
      {items.map((item, k) => (
        <li
          key={item}
          className={[
            "iv-rise inline-flex items-center gap-2.5 border px-3.5 py-2 font-sans text-[0.9375rem] leading-snug transition-colors duration-300 hover:border-sacred",
            tone === "dark" ? "border-white/15 bg-white/[0.03] text-white" : "border-ink/14 bg-paper text-ink",
          ].join(" ")}
          style={{ "--d": `${k * 55}ms` } as CSSProperties}
        >
          <span aria-hidden className="block size-1.5 shrink-0 bg-sacred" />
          {item}
        </li>
      ))}
    </InView>
  );
}

/** "Label: text" items as ruled rows, the label beside its text from 640px. */
export function DefRows({ items, tone = "light", rules, emphasis }: { items: readonly string[] } & Copy) {
  return (
    <InView as="ul" className={`border-t ${toneRule[tone]}`}>
      {items.map((item, k) => {
        const { label, rest } = splitLabel(item);
        return (
          <li
            key={item}
            className={`iv-rise grid gap-1.5 border-b py-5 sm:grid-cols-[minmax(0,14rem)_1fr] sm:gap-8 ${toneRule[tone]}`}
            style={{ "--d": `${k * 70}ms` } as CSSProperties}
          >
            <strong className={`font-sans text-base font-semibold ${toneInk[tone]}`}>
              {label}
              <span className="text-sacred">:</span>
            </strong>
            <span className={`font-sans text-base leading-relaxed text-pretty ${toneText[tone]}`}>
              <Linked text={rest} rules={rules} tone={tone} emphasis={emphasis} />
            </span>
          </li>
        );
      })}
    </InView>
  );
}

/** A bold call to action, set off by the brand's red rule. */
export function Callout({ text, tone = "light", rules, emphasis, className = "" }: { text: string; className?: string } & Copy) {
  return (
    <p
      data-reveal
      className={`border-l-2 border-sacred pl-5 font-sans text-lg leading-relaxed text-pretty sm:text-xl ${toneInk[tone]} ${className}`}
    >
      <strong className="font-semibold">
        <Linked text={text} rules={rules} tone={tone} emphasis={emphasis} />
      </strong>
    </p>
  );
}

/**
 * A section's copy in document order. Sub-sections (H3) are ruled off, with
 * the document's own number ("1. …"), where it has one, set in red.
 */
export function Blocks({ blocks, tone = "light", rules, emphasis }: { blocks: readonly Block[] } & Copy) {
  return (
    <>
      {blocks.map((b, i) => {
        const key = `${i}`;
        const first = i === 0;
        if ("p" in b) {
          return (
            <p key={key} data-reveal className={`${LEAD} ${toneText[tone]} ${first ? "" : "mt-5"}`}>
              <Linked text={b.p} rules={rules} tone={tone} emphasis={emphasis} />
            </p>
          );
        }
        if ("strong" in b) {
          return <Callout key={key} text={b.strong} tone={tone} rules={rules} emphasis={emphasis} className={first ? "" : "mt-9"} />;
        }
        if ("list" in b) {
          return (
            <div key={key} className={first ? "" : "mt-9"}>
              {b.intro ? <ListIntro text={b.intro} tone={tone} rules={rules} className="mb-4" /> : null}
              <Chips items={b.list} tone={tone} />
            </div>
          );
        }
        if ("defs" in b) {
          return (
            <div key={key} className={first ? "" : "mt-9"}>
              {b.intro ? <ListIntro text={b.intro} tone={tone} rules={rules} className="mb-4" /> : null}
              <DefRows items={b.defs} tone={tone} rules={rules} emphasis={emphasis} />
            </div>
          );
        }
        const { prefix, text } = splitStep(b.sub);
        return (
          <div key={key} className={first ? "" : `mt-14 border-t pt-12 lg:mt-16 lg:pt-14 ${toneRule[tone]}`}>
            <h3
              data-reveal
              className={`font-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-[1.1] text-balance ${toneInk[tone]}`}
            >
              {prefix ? (
                <>
                  <span className="text-sacred">{prefix}</span> {text}
                </>
              ) : (
                text
              )}
            </h3>
            <div className="mt-6">
              <Blocks blocks={b.blocks} tone={tone} rules={rules} emphasis={emphasis} />
            </div>
          </div>
        );
      })}
    </>
  );
}
