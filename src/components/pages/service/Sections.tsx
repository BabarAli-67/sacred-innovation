import type { CSSProperties, ReactNode } from "react";
import ImageReveal from "@/components/ui/image-reveal";
import { ESTIMATE_PATH, PHONE_RULE, pad, splitLabel, type LinkRule } from "@/lib/page-copy";
import ExpandPanels from "../ExpandPanels";
import InView from "../InView";
import ServiceAreaMap from "../ServiceAreaMap";
import Signoff from "../Signoff";
import { photos } from "../photos";
import { Eyebrow, H2, LEAD, Linked, PAD, SHELL } from "../primitives";
import { Blocks, Callout, ListIntro, toneText, type Tone } from "./Blocks";
import { sectionId, splitStep, type Block, type ClosingBlock, type Section } from "./content";
import ProcessTrack from "./ProcessTrack";

export type Bg = "paper" | "linen" | "ink";

const BG: Record<Bg, string> = {
  paper: "bg-paper text-ink",
  linen: "bg-linen text-ink",
  ink: "bg-ink text-white",
};
const toneOf = (bg: Bg): Tone => (bg === "ink" ? "dark" : "light");

type Copy = { rules: readonly LinkRule[]; emphasis: readonly string[] };
type SectionProps = { section: Section; index: string; bg: Bg } & Copy;

/** Blocks up to (not including) the first one that matches, that one, and the rest. */
function splitAt(blocks: readonly Block[], test: (b: Block) => boolean) {
  const at = blocks.findIndex(test);
  if (at < 0) return { before: blocks, hit: undefined, after: [] as Block[] };
  return { before: blocks.slice(0, at), hit: blocks[at], after: blocks.slice(at + 1) };
}

function Heading({ section, index, bg, className = "" }: { section: Section; index: string; bg: Bg; className?: string }) {
  const id = sectionId(section.heading);
  return (
    <>
      <Eyebrow index={index} tone={toneOf(bg)} />
      <h2 id={`${id}-heading`} data-reveal className={`${H2} mt-7 ${className}`}>
        {section.heading}
      </h2>
    </>
  );
}

function Shell({ section, bg, children }: { section: Section; bg: Bg; children: ReactNode }) {
  const id = sectionId(section.heading);
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`scroll-mt-20 ${BG[bg]}`}>
      <div className={`${SHELL} ${PAD}`}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Prose: a service described, with bullets and sub-sections           */
/* ------------------------------------------------------------------ */

export function Prose({ section, index, bg, rules, emphasis }: SectionProps) {
  const tone = toneOf(bg);
  const photo = section._image ? photos[section._image] : null;
  const body = <Blocks blocks={section.blocks} tone={tone} rules={rules} emphasis={emphasis} />;

  if (photo) {
    return (
      <Shell section={section} bg={bg}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Heading section={section} index={index} bg={bg} />
              <ImageReveal
                src={photo.src}
                alt={photo.alt}
                sizes="(min-width: 1440px) 520px, (min-width: 1024px) 36vw, 100vw"
                className="mt-10 aspect-[4/3] lg:mt-12 lg:aspect-auto lg:h-[clamp(15rem,40vh,24rem)]"
              />
            </div>
          </div>
          <div className="lg:col-span-7 lg:pt-16">{body}</div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell section={section} bg={bg}>
      <Heading section={section} index={index} bg={bg} className="max-w-[22ch]" />
      <div className="mt-12 lg:mt-16 lg:grid lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7 lg:col-start-6">{body}</div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Factors: "Label: text" items as a ruled grid                        */
/* ------------------------------------------------------------------ */

export function Factors({ section, index, bg, rules, emphasis }: SectionProps) {
  const tone = toneOf(bg);
  const { before, hit, after } = splitAt(section.blocks, (b) => "defs" in b);
  const defs = hit && "defs" in hit ? hit : null;
  return (
    <Shell section={section} bg={bg}>
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <Heading section={section} index={index} bg={bg} />
        </div>
        <div className="lg:col-span-5 lg:col-start-8 lg:pt-14">
          <Blocks blocks={before} tone={tone} rules={rules} emphasis={emphasis} />
        </div>
      </div>

      {defs ? (
        <div className="mt-14 lg:mt-20">
          {defs.intro ? <ListIntro text={defs.intro} tone={tone} rules={rules} className="mb-5" /> : null}
          <InView as="ul" className="grid border-t border-l border-ink/12 sm:grid-cols-2 xl:grid-cols-3">
            {defs.defs.map((item, k) => {
              const { label, rest } = splitLabel(item);
              return (
                <li
                  key={item}
                  className="iv-rise group relative border-r border-b border-ink/12 p-7 lg:p-9"
                  style={{ "--d": `${k * 80}ms` } as CSSProperties}
                >
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-sacred transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  />
                  <span aria-hidden className="block font-sans text-[0.6875rem] tracking-[0.22em] text-sacred tabular-nums">
                    {pad(k)}
                  </span>
                  <strong className="mt-8 block font-display text-[1.625rem] leading-[1.1] font-normal text-ink lg:mt-12">
                    {label}
                    <span className="text-sacred">:</span>
                  </strong>
                  <p className="mt-3 font-sans text-base leading-relaxed text-pretty text-ink/70">
                    <Linked text={rest} rules={rules} emphasis={emphasis} />
                  </p>
                </li>
              );
            })}
          </InView>
        </div>
      ) : null}

      {after.length ? (
        <div className="mt-12 lg:mt-16 lg:grid lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7 lg:col-start-6">
            <Blocks blocks={after} tone={tone} rules={rules} emphasis={emphasis} />
          </div>
        </div>
      ) : null}
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Why: the reasons as photo panels on ink                             */
/* ------------------------------------------------------------------ */

export function Why({ section, index, rules, emphasis }: SectionProps) {
  const { before, hit, after } = splitAt(section.blocks, (b) => "defs" in b);
  const defs = hit && "defs" in hit ? hit : null;
  const images = (section._images ?? []).map((k) => photos[k]);
  return (
    <Shell section={section} bg="ink">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <Heading section={section} index={index} bg="ink" />
        </div>
        <div className="lg:col-span-5 lg:col-start-8 lg:pt-14">
          <Blocks blocks={before} tone="dark" rules={rules} emphasis={emphasis} />
          {defs?.intro ? <ListIntro text={defs.intro} tone="dark" rules={rules} className="mt-8" /> : null}
        </div>
      </div>

      {defs ? (
        <div className="mt-14 lg:mt-20">
          <ExpandPanels items={defs.defs} images={images} />
        </div>
      ) : null}

      {after.length ? (
        <div className="mt-12 lg:mt-16 lg:grid lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7 lg:col-start-6">
            <Blocks blocks={after} tone="dark" rules={rules} emphasis={emphasis} />
          </div>
        </div>
      ) : null}
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Steps: the process as a timeline                                    */
/* ------------------------------------------------------------------ */

export function Steps({ section, index, bg, rules, emphasis }: SectionProps) {
  const tone = toneOf(bg);
  const dark = bg === "ink";
  // The copy before the first step sits under the heading; anything after the last follows the steps.
  const first = section.blocks.findIndex((b) => "sub" in b);
  const last = section.blocks.findLastIndex((b) => "sub" in b);
  const lead = first < 0 ? section.blocks : section.blocks.slice(0, first);
  const steps = section.blocks.filter((b): b is Extract<Block, { sub: string }> => "sub" in b);
  const tail = last < 0 ? [] : section.blocks.slice(last + 1);
  return (
    <Shell section={section} bg={bg}>
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Heading section={section} index={index} bg={bg} />
            {lead.length ? (
              <div className="mt-7">
                <Blocks blocks={lead} tone={tone} rules={rules} emphasis={emphasis} />
              </div>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-7">
          <ProcessTrack dark={dark}>
            {steps.map((step, k) => {
              const { prefix, text } = splitStep(step.sub);
              return (
                <li key={step.sub} data-step className="relative pb-14 pl-11 last:pb-0 sm:pl-14 lg:pb-16">
                  <span
                    aria-hidden
                    className={`absolute top-[0.5rem] left-0 grid size-[11px] place-items-center border border-sacred ${dark ? "bg-ink" : bg === "linen" ? "bg-linen" : "bg-paper"}`}
                  >
                    <span className="pt-dot block size-[5px] bg-sacred" />
                  </span>
                  <div className="pt-body">
                    <h3
                      data-reveal
                      className={`font-display text-[clamp(1.5rem,2.4vw,2.125rem)] leading-[1.1] text-balance ${dark ? "text-white" : "text-ink"}`}
                    >
                      {prefix ? (
                        <>
                          <span className="mb-3 block font-sans text-xs font-medium tracking-[0.16em] text-sacred tabular-nums">
                            {prefix}
                          </span>{" "}
                          {text}
                        </>
                      ) : (
                        <>
                          <span aria-hidden className="mb-3 block font-sans text-xs tracking-[0.16em] text-sacred tabular-nums">
                            {pad(k)}
                          </span>
                          {text}
                        </>
                      )}
                    </h3>
                    <div className="mt-5">
                      <Blocks blocks={step.blocks} tone={tone} rules={rules} emphasis={emphasis} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ProcessTrack>
          {tail.length ? (
            <div className="mt-14">
              <Blocks blocks={tail} tone={tone} rules={rules} emphasis={emphasis} />
            </div>
          ) : null}
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Areas: the service-area list and its map                            */
/* ------------------------------------------------------------------ */

export function Areas({ section, index, bg, rules, emphasis }: SectionProps) {
  const { before, hit, after } = splitAt(section.blocks, (b) => "list" in b);
  const list = hit && "list" in hit ? hit : null;
  if (!list) return <Prose section={section} index={index} bg={bg} rules={rules} emphasis={emphasis} />;

  const areaRules = [...rules, { match: "Contact Sacred Innovations", href: ESTIMATE_PATH }];
  // A short "… include:" line sits above the list; a long one reads as body copy.
  const shortIntro = list.intro && list.intro.length <= 60 ? list.intro : "";
  const body: Block[] = [...before, ...(list.intro && !shortIntro ? [{ p: list.intro }] : [])];
  const [outro, ...more] = after.filter((b): b is { p: string } => "p" in b);
  const names = list.list.slice(0, 5).map((s, i) => (i === 0 && !/^Conroe/.test(s) ? "Conroe" : s.replace(/, (TX|Texas)$/, "")));

  return (
    <Shell section={section} bg={bg}>
      <ServiceAreaMap
        tone={bg === "paper" ? "paper" : "linen"}
        listIntro={shortIntro}
        items={list.list}
        names={names}
        outro={outro ? <Linked text={outro.p} rules={areaRules} emphasis={emphasis} /> : null}
        after={more.map((b) => (
          <p key={b.p} data-reveal className="mt-5 font-sans text-base leading-relaxed text-pretty text-ink/70">
            <Linked text={b.p} rules={areaRules} emphasis={emphasis} />
          </p>
        ))}
      >
        <Heading section={section} index={index} bg={bg} />
        {body.map((b, i) =>
          "p" in b ? (
            <p key={i} data-reveal className={`${LEAD} mt-7 text-ink/70`}>
              <Linked text={b.p} rules={areaRules} emphasis={emphasis} />
            </p>
          ) : null,
        )}
      </ServiceAreaMap>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

export function Faq({ section, index, bg, rules, emphasis }: SectionProps) {
  const items = section.blocks.filter((b): b is Extract<Block, { sub: string }> => "sub" in b);
  const answerRules = [PHONE_RULE, ...rules, { match: "contact page", href: "/contact" }];
  return (
    <Shell section={section} bg={bg}>
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Heading section={section} index={index} bg={bg} />
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="border-t border-ink/12">
            {items.map((item, i) => {
              const { prefix, text } = splitStep(item.sub);
              return (
                <details key={item.sub} data-reveal className="faq-item group border-b border-ink/12">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 transition-colors duration-200 hover:text-ink/70 sm:py-7">
                    <h3 className="flex gap-5 font-display text-[clamp(1.125rem,1.9vw,1.5rem)] leading-snug text-balance">
                      {prefix ? (
                        <span className="mt-[0.4em] w-6 shrink-0 font-sans text-[0.6875rem] leading-none tracking-[0.2em] text-sacred tabular-nums">
                          {prefix}
                        </span>
                      ) : (
                        <span aria-hidden className="mt-[0.4em] w-6 shrink-0 font-sans text-[0.6875rem] leading-none tracking-[0.2em] text-sacred tabular-nums">
                          {pad(i)}
                        </span>
                      )}{" "}
                      <span>{text}</span>
                    </h3>
                    <span aria-hidden className="relative mt-1.5 block size-4 shrink-0">
                      <span className="absolute top-1/2 left-0 h-px w-4 -translate-y-1/2 bg-sacred" />
                      <span className="faq-plus absolute top-0 left-1/2 h-4 w-px -translate-x-1/2 bg-sacred transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                    </span>
                  </summary>
                  <div className="max-w-[46rem] pb-7 pl-11">
                    {item.blocks.map((b, j) =>
                      "p" in b ? (
                        <p key={j} className={`font-sans text-base leading-relaxed text-pretty text-ink/70 ${j ? "mt-4" : ""}`}>
                          <Linked text={b.p} rules={answerRules} emphasis={emphasis} />
                        </p>
                      ) : (
                        <div key={j} className={j ? "mt-4" : ""}>
                          <Blocks blocks={[b]} rules={answerRules} emphasis={emphasis} />
                        </div>
                      ),
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      </div>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */
/* Closing                                                             */
/* ------------------------------------------------------------------ */

/** Consecutive contact lines gathered into one list, everything else as is. */
function groupClosing(blocks: readonly ClosingBlock[]) {
  const out: (ClosingBlock | { contacts: string[] })[] = [];
  for (const b of blocks) {
    const last = out[out.length - 1];
    if ("contact" in b) {
      if (last && "contacts" in last) last.contacts.push(b.contact);
      else out.push({ contacts: [b.contact] });
    } else if (!("signoff" in b)) out.push(b);
  }
  return out;
}

export function Closing({
  heading,
  blocks,
  index,
  rules,
  emphasis,
}: { heading: string; blocks: readonly ClosingBlock[]; index: string } & Copy) {
  const signoff = blocks.find((b): b is { signoff: string } => "signoff" in b);
  const closingRules: LinkRule[] = [
    PHONE_RULE,
    ...rules,
    { match: "https://sacred-innovations.com/request-estimate/", href: "https://sacred-innovations.com/request-estimate/" },
    { match: "https://sacred-innovations.com/", href: "https://sacred-innovations.com/" },
    { match: "https://sacred-innovation.vercel.app/", href: "/" },
    { match: "estimate link", href: ESTIMATE_PATH },
    { match: "Contact Sacred Innovations", href: ESTIMATE_PATH },
  ];
  const text = toneText.dark;

  return (
    <section aria-labelledby="closing-heading" className="relative isolate overflow-hidden bg-ink text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50rem_30rem_at_10%_0%,rgb(227_50_43/0.12),transparent_70%)]"
      />
      <div className={`${SHELL} pt-24 pb-20 lg:pt-36 lg:pb-28`}>
        <Eyebrow index={index} tone="dark" />

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <h2
            id="closing-heading"
            data-reveal
            className="font-display text-[clamp(2.25rem,5.2vw,4.75rem)] leading-[1.02] text-balance lg:col-span-7"
          >
            {heading}
          </h2>

          <div className="lg:col-span-5 lg:pt-3">
            {groupClosing(blocks).map((b, i) => {
              const gap = i ? "mt-6" : "";
              if ("contacts" in b) {
                return (
                  <InView as="ul" key={i} className={`${i ? "mt-8" : ""} border-t border-white/12`}>
                    {b.contacts.map((line, k) => {
                      const { label, rest } = splitLabel(line);
                      return (
                        <li
                          key={line}
                          className="iv-rise grid gap-1 border-b border-white/12 py-4 sm:grid-cols-[10.5rem_1fr] sm:gap-5"
                          style={{ "--d": `${k * 90}ms` } as CSSProperties}
                        >
                          <span className="font-sans text-sm leading-relaxed text-white/50">
                            {label}
                            <span className="text-sacred">:</span>
                          </span>
                          <span className="font-sans text-base leading-relaxed text-white [overflow-wrap:anywhere]">
                            <Linked text={rest} rules={closingRules} tone="dark" />
                          </span>
                        </li>
                      );
                    })}
                  </InView>
                );
              }
              if ("card" in b) {
                return (
                  <p key={i} data-reveal className={`${i ? "mt-10" : ""} font-display text-[1.75rem] leading-tight text-white`}>
                    {b.card}
                  </p>
                );
              }
              if ("strong" in b) {
                return (
                  <Callout key={i} text={b.strong} tone="dark" rules={closingRules} emphasis={emphasis} className={i ? "mt-8" : ""} />
                );
              }
              if ("p" in b) {
                return (
                  <p key={i} data-reveal className={`${gap} font-sans text-base leading-relaxed text-pretty ${text} sm:text-lg`}>
                    <Linked text={b.p} rules={closingRules} tone="dark" emphasis={emphasis} />
                  </p>
                );
              }
              return null;
            })}
          </div>
        </div>

        {signoff ? (
          <div className="mt-20 border-t border-white/12 pt-12 lg:mt-28 lg:pt-16">
            <Signoff lines={[signoff.signoff]} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
