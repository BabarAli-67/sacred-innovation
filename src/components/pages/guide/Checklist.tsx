import InView from "../InView";
import { SHELL } from "../primitives";
import type { GuideSection } from "./content";
import { body, d, dark, Heading, Marker, Rich, Shell, type Bg, type Copy } from "./parts";

/**
 * A list of things to prepare, set as a clipboard sheet: as it comes into
 * view the boxes are ticked one after another, each item darkening as its
 * tick draws in.
 */
export default function Checklist({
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
  const at = section.blocks.findIndex((b) => "list" in b);
  const before = section.blocks.slice(0, at);
  const list = section.blocks[at] as { intro?: string; list: string[] };
  const after = section.blocks.slice(at + 1);
  const tone = dark(bg) ? "dark" : "light";
  const sheet = bg === "linen" ? "bg-paper" : "bg-linen";

  return (
    <Shell id={id} bg={bg}>
      <div className={`${SHELL} py-24 lg:py-36`}>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Marker index={index} total={total} bg={bg} />
            <Heading id={`${id}-heading`} text={section.heading} bg={bg} className="mt-8" />
            {before.map((b, i) =>
              "p" in b ? (
                <InView key={i}>
                  <p className={`gd-curtain mt-7 font-sans text-base leading-relaxed text-pretty sm:text-lg ${body(bg)}`} style={d(180)}>
                    <Rich text={b.p} copy={copy} tone={tone} />
                  </p>
                </InView>
              ) : null,
            )}
          </div>

          <div className="lg:col-span-7">
            <div className={`relative border border-ink/10 px-7 pt-12 pb-8 shadow-[0_40px_80px_-48px_rgb(11_11_11/0.45)] sm:px-10 lg:px-12 ${sheet}`}>
              {/* The clip at the top of the sheet */}
              <span aria-hidden className="absolute -top-3 left-1/2 block h-6 w-28 -translate-x-1/2 bg-ink" />
              <span aria-hidden className="absolute -top-1 left-1/2 block size-1.5 -translate-x-1/2 bg-sacred" />
              {list.intro ? (
                <p className="font-display text-[clamp(1.375rem,2vw,1.75rem)] leading-tight text-ink">{list.intro}</p>
              ) : null}
              <InView as="ul" className="mt-6" rootMargin="0px 0px -20% 0px" threshold={0.2}>
                {list.list.map((item, i) => (
                  <li key={item} className="flex items-start gap-4 border-b border-ink/10 py-4 last:border-b-0">
                    <span aria-hidden className="gd-box mt-0.5 grid size-5 shrink-0 place-items-center border border-sacred bg-sacred" style={d(250 + i * 140)}>
                      <svg viewBox="0 0 20 20" className="size-4" fill="none">
                        <path
                          d="M4.5 10.5l3.5 3.5 7.5-8"
                          pathLength={1}
                          stroke="#ffffff"
                          strokeWidth="2"
                          strokeLinecap="square"
                          className="gd-tick"
                          style={d(330 + i * 140)}
                        />
                      </svg>
                    </span>
                    <span className="gd-ticked font-sans text-base leading-snug text-ink sm:text-[1.0625rem]" style={d(330 + i * 140)}>
                      {item}
                    </span>
                  </li>
                ))}
              </InView>
            </div>

            {after.map((b, i) =>
              "p" in b ? (
                <InView key={i} className={i ? "mt-6" : "mt-12"}>
                  <p className={`gd-curtain font-sans text-base leading-relaxed text-pretty sm:text-lg ${body(bg)}`} style={d(100)}>
                    <Rich text={b.p} copy={copy} tone={tone} />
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
