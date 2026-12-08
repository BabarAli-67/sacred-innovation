import InView from "../InView";
import { SHELL } from "../primitives";
import { splitLead, type Block, type GuideSection } from "./content";
import { body, d, dark, Heading, Marker, Rich, Shell, type Bg, type Copy } from "./parts";
import StepsLine from "./StepsLine";

type Step = { label: string; title: string; lead?: string; text: string };

/** Steps from "Step 1: …" sub-headings, or from a numbered list. */
function stepsOf(blocks: readonly Block[]) {
  const steps: Step[] = [];
  const before: Block[] = [];
  const after: Block[] = [];
  for (const b of blocks) {
    if ("sub" in b) {
      const { prefix, text } = splitLead(b.sub);
      steps.push({ label: prefix, title: text, text: b.blocks.map((x) => ("p" in x ? x.p : "")).join(" ") });
    } else if ("ol" in b) {
      for (const it of b.ol) steps.push({ label: it.n, title: "", lead: it.lead, text: it.text });
    } else (steps.length ? after : before).push(b);
  }
  return { steps, before, after };
}

/**
 * A process as a row of steps under big outlined numerals. A red line
 * draws along the row as the reader scrolls and each numeral fills with red
 * from the bottom as the line reaches it. A column below 1024px.
 */
export default function Steps({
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
  const { steps, before, after } = stepsOf(section.blocks);
  const cols = steps.length >= 5 ? "lg:grid-cols-5" : steps.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  const tone = dark(bg) ? "dark" : "light";

  return (
    <Shell id={id} bg={bg}>
      <div className={`${SHELL} py-24 lg:py-36`}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <Marker index={index} total={total} bg={bg} />
            <Heading id={`${id}-heading`} text={section.heading} bg={bg} className="mt-8" />
          </div>
          <div className="self-end lg:col-span-5">
            {before.map((b, i) =>
              "p" in b ? (
                <InView key={i}>
                  <p className={`gd-curtain font-sans text-base leading-relaxed text-pretty sm:text-lg ${i ? "mt-5" : ""} ${body(bg)}`} style={d(160 + i * 120)}>
                    <Rich text={b.p} copy={copy} tone={tone} />
                  </p>
                </InView>
              ) : null,
            )}
          </div>
        </div>

        <div className="mt-16 lg:mt-24">
          <StepsLine>
            <ol className={`grid gap-12 lg:gap-8 ${cols}`}>
              {steps.map((s, i) => (
                <li key={s.label + s.title} data-step className="gd-step relative pl-10 lg:pl-0">
                  {/* Numeral: an outline, and a red copy that fills it from the bottom */}
                  <span aria-hidden className="relative block font-display text-[clamp(4rem,6.5vw,6rem)] leading-none tabular-nums">
                    <span className="block text-transparent [-webkit-text-stroke:1px_rgb(11_11_11/0.28)]">{String(i + 1).padStart(2, "0")}</span>
                    <span className="gd-num-fill absolute inset-0 block text-sacred">{String(i + 1).padStart(2, "0")}</span>
                  </span>
                  {/* Marker on the line */}
                  <span aria-hidden className="gd-step-dot absolute top-1.5 left-0 block size-[11px] bg-sacred lg:top-[calc(7.25rem-5px)]" />
                  <div className="gd-step-body mt-6 lg:mt-12 lg:pr-4">
                    {s.title ? (
                      <h3 className="font-display text-[clamp(1.25rem,1.7vw,1.5rem)] leading-snug text-balance">
                        <span className="mb-3 block font-sans text-[0.6875rem] font-medium tracking-[0.22em] text-sacred uppercase">{s.label}</span>{" "}
                        {s.title}
                      </h3>
                    ) : (
                      <p className="font-sans text-[0.6875rem] font-medium tracking-[0.22em] text-sacred uppercase">{s.label}</p>
                    )}
                    <p className={`mt-3 font-sans text-[0.9375rem] leading-relaxed text-pretty ${body(bg)}`}>
                      {s.lead ? (
                        <>
                          <strong className={`mb-2 block font-display text-[clamp(1.25rem,1.7vw,1.5rem)] leading-snug font-normal ${dark(bg) ? "text-white" : "text-ink"}`}>
                            {s.lead}
                          </strong>{" "}
                        </>
                      ) : null}
                      <Rich text={s.text} copy={copy} tone={tone} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </StepsLine>
        </div>

        {after.map((b, i) =>
          "p" in b ? (
            <InView key={i} className="mt-16 max-w-[48rem] lg:mt-20">
              <p className={`gd-slide flex gap-5 font-sans text-base leading-relaxed text-pretty sm:text-lg ${body(bg)}`} style={d(80)}>
                <span aria-hidden className="mt-3 block h-px w-10 shrink-0 bg-sacred" />
                <span>
                  <Rich text={b.p} copy={copy} tone={tone} />
                </span>
              </p>
            </InView>
          ) : null,
        )}
      </div>
    </Shell>
  );
}
