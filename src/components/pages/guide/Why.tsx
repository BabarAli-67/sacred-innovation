import InView from "../InView";
import { SHELL } from "../primitives";
import { partition, type GuideSection } from "./content";
import { d, Heading, Marker, Rich, Shell, type Bg, type Copy } from "./parts";
import TiltCard from "./TiltCard";

/** Bento spans for up to six cards at lg (six columns). */
const SPANS = ["lg:col-span-3", "lg:col-span-3", "lg:col-span-2", "lg:col-span-2", "lg:col-span-2", "lg:col-span-6"];

/**
 * Reasons as a dark bento: the cards flip up into place from below like
 * panels being raised, one after another, and lean toward the pointer once
 * they are there.
 */
export default function Why({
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
  const { before, subs } = partition(section.blocks);
  return (
    <Shell id={id} bg={bg}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(56rem_32rem_at_100%_0%,rgb(227_50_43/0.14),transparent_70%)]" />
      <div className={`${SHELL} py-24 lg:py-36`}>
        <Marker index={index} total={total} bg={bg} />
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Heading id={`${id}-heading`} text={section.heading} bg={bg} className="lg:col-span-7" />
          <div className="lg:col-span-5 lg:pt-3">
            {before.map((b, i) =>
              "p" in b ? (
                <InView key={i}>
                  <p className={`gd-curtain font-sans text-base leading-relaxed text-pretty text-white/70 sm:text-lg ${i ? "mt-5" : ""}`} style={d(160 + i * 120)}>
                    <Rich text={b.p} copy={copy} tone="dark" />
                  </p>
                </InView>
              ) : null,
            )}
          </div>
        </div>

        <div className="mt-16 grid gap-3 sm:grid-cols-2 lg:mt-20 lg:grid-cols-6 [perspective:1600px]">
          {subs.map((s, i) => (
            <InView key={s.sub} className={`${SPANS[i] ?? "lg:col-span-2"} ${i === subs.length - 1 && subs.length % 2 ? "sm:col-span-2 lg:col-span-2" : ""}`}>
              <div className="gd-flip h-full" style={d((i % 3) * 120)}>
                <TiltCard className="flex h-full flex-col border border-white/10 bg-white/[0.035] p-8 transition-colors duration-500 hover:border-white/25 sm:p-10">
                  <span aria-hidden className="flex items-center justify-between">
                    <span className="font-sans text-[0.6875rem] tracking-[0.26em] text-white/45 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                    <span className="block size-2 bg-sacred transition-transform duration-500 group-hover:rotate-45" />
                  </span>
                  <h3 className="mt-12 font-display text-[clamp(1.5rem,2.2vw,1.875rem)] leading-tight text-balance text-white">{s.sub}</h3>
                  {s.blocks.map((b, k) =>
                    "p" in b ? (
                      <p key={k} className="mt-4 font-sans text-base leading-relaxed text-pretty text-white/65">
                        <Rich text={b.p} copy={copy} tone="dark" />
                      </p>
                    ) : null,
                  )}
                </TiltCard>
              </div>
            </InView>
          ))}
        </div>
      </div>
    </Shell>
  );
}
