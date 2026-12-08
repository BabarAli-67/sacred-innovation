import type { CSSProperties } from "react";
import InView from "../InView";
import { SHELL } from "../primitives";
import { partition, splitLead, type GuideSection } from "./content";
import { d, Heading, Marker, Rich, Shell, type Bg, type Copy } from "./parts";

/**
 * Questions as open index cards in two columns, every answer on show (no
 * clicking to find them). Each card is dealt onto the table as it comes
 * into view: it lands from below with a slight turn that straightens out,
 * alternating left and right.
 */
export default function Faq({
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
  const { subs } = partition(section.blocks);
  const card = bg === "linen" ? "bg-paper" : "bg-linen";
  return (
    <Shell id={id} bg={bg}>
      <div className={`${SHELL} py-24 lg:py-36`}>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Marker index={index} total={total} bg={bg} />
            <Heading id={`${id}-heading`} text={section.heading} bg={bg} className="mt-8" />
          </div>
          <span aria-hidden className="hidden font-display text-[clamp(5rem,9vw,8rem)] leading-[0.8] text-sacred/12 lg:block">?</span>
        </div>

        <div className="mt-14 gap-4 md:columns-2 lg:mt-20">
          {subs.map((s, i) => {
            const { prefix, text } = splitLead(s.sub);
            return (
              <InView key={s.sub} className="mb-4 break-inside-avoid" rootMargin="0px 0px -6% 0px">
                <article
                  className={`gd-deal group relative border border-ink/10 p-8 transition-[border-color,box-shadow] duration-500 hover:border-ink/25 hover:shadow-[0_28px_60px_-40px_rgb(11_11_11/0.5)] sm:p-10 ${card}`}
                  style={{ ...d((i % 2) * 120), "--r": i % 2 ? "2.5deg" : "-2.5deg" } as CSSProperties}
                >
                  <span aria-hidden className="absolute top-0 left-0 h-0.5 w-24 origin-left scale-x-50 bg-sacred transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100" />
                  <h3 className="font-display text-[clamp(1.25rem,1.8vw,1.5rem)] leading-snug text-balance text-ink">
                    {prefix ? <span className="mr-3 font-sans text-sm tracking-[0.18em] text-sacred tabular-nums">{prefix}</span> : null}
                    {prefix ? " " : null}
                    {text}
                  </h3>
                  {s.blocks.map((b, k) =>
                    "p" in b ? (
                      <p key={k} className="mt-4 font-sans text-base leading-relaxed text-pretty text-ink/70">
                        <Rich text={b.p} copy={copy} />
                      </p>
                    ) : null,
                  )}
                </article>
              </InView>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}
