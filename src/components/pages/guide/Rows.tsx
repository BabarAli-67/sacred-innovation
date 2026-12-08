import InView from "../InView";
import { SHELL } from "../primitives";
import { partition, type GuideSection } from "./content";
import { body, d, dark, Heading, Marker, Rich, Shell, type Bg, type Copy } from "./parts";

/**
 * Factors as a ruled ledger: the heading and lead-in stay on the left while
 * each row on the right opens with its rule drawing across, its title
 * sliding in from the left and its note fading up after. Pointing at a row
 * runs a red bar down its edge.
 */
export default function Rows({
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
  const { before, subs, after } = partition(section.blocks);
  const tone = dark(bg) ? "dark" : "light";
  return (
    <Shell id={id} bg={bg}>
      <div className={`${SHELL} py-24 lg:py-36`}>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <Marker index={index} total={total} bg={bg} />
              <Heading id={`${id}-heading`} text={section.heading} bg={bg} className="mt-8" size="text-[clamp(2rem,3.6vw,3rem)]" />
              {before.map((b, i) =>
                "p" in b ? (
                  <InView key={i}>
                    <p
                      className={[
                        "gd-curtain mt-6 font-sans leading-relaxed text-pretty",
                        b.p.endsWith(":") ? "text-sm font-medium tracking-[0.02em] text-ink" : `text-base sm:text-lg ${body(bg)}`,
                      ].join(" ")}
                      style={d(180 + i * 120)}
                    >
                      <Rich text={b.p} copy={copy} tone={tone} />
                    </p>
                  </InView>
                ) : null,
              )}
            </div>
          </div>

          <div className="lg:col-span-8">
            <ul>
              {subs.map((s, i) => (
                <InView
                  as="li"
                  key={s.sub}
                  className="group/row relative grid gap-x-8 gap-y-3 py-9 sm:grid-cols-[4.5rem_1fr] lg:grid-cols-[4.5rem_minmax(0,0.9fr)_minmax(0,1.1fr)] lg:py-11"
                >
                    <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-ink/10" />
                    <span aria-hidden className="gd-rule absolute inset-x-0 top-0 h-px bg-ink/45" style={d(0)} />
                    <span aria-hidden className="absolute top-0 bottom-0 -left-4 w-0.5 origin-top scale-y-0 bg-sacred transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/row:scale-y-100 sm:-left-6" />
                    <span aria-hidden className="gd-slide font-display text-3xl leading-none text-sacred tabular-nums" style={d(150)}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3
                      className="gd-slide font-display text-[clamp(1.375rem,2vw,1.75rem)] leading-tight text-balance transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/row:translate-x-1.5"
                      style={d(260)}
                    >
                      {s.sub}
                    </h3>
                    <div className="gd-curtain sm:col-start-2 lg:col-start-3" style={d(420)}>
                      {s.blocks.map((b, k) =>
                        "p" in b ? (
                          <p key={k} className={`font-sans text-base leading-relaxed text-pretty ${body(bg)} ${k ? "mt-3" : ""}`}>
                            <Rich text={b.p} copy={copy} tone={tone} />
                          </p>
                        ) : null,
                      )}
                    </div>
                </InView>
              ))}
            </ul>
            <span aria-hidden className="block h-px bg-ink/10" />

            {after.map((b, i) =>
              "p" in b ? (
                <InView key={i} className="mt-12">
                  <p className={`gd-slide flex gap-5 font-sans text-base leading-relaxed text-pretty sm:text-lg ${dark(bg) ? "text-white" : "text-ink"}`} style={d(80)}>
                    <span aria-hidden className="mt-3 block h-px w-10 shrink-0 bg-sacred" />
                    <span>
                      <Rich text={b.p} copy={copy} tone={tone} />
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
