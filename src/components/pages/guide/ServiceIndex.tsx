import Image from "next/image";
import Link from "next/link";
import InView from "../InView";
import { photos as library } from "../photos";
import { Arrow, SHELL } from "../primitives";
import { partition, splitLead, type Block, type GuidePage, type GuideSection } from "./content";
import IndexViewer from "./IndexViewer";
import { body, d, Heading, Marker, Rich, Shell, type Bg, type Copy } from "./parts";

function Body({ blocks, copy }: { blocks: readonly Block[]; copy: Copy }) {
  return (
    <>
      {blocks.map((b, i) => {
        if ("p" in b) {
          return (
            <p key={i} className="mt-5 font-sans text-base leading-relaxed text-pretty text-ink/72 sm:text-[1.0625rem]">
              <Rich text={b.p} copy={copy} />
            </p>
          );
        }
        if ("list" in b) {
          return (
            <InView key={i} className="mt-7 border-y border-ink/10 py-6">
              {b.intro ? <p className="font-sans text-sm font-medium tracking-[0.02em] text-ink">{b.intro}</p> : null}
              <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {b.list.map((item, k) => (
                  <li key={item} className="gd-slide flex gap-3 font-sans text-[0.9375rem] leading-snug text-ink/80" style={d(k * 70)}>
                    <span aria-hidden className="mt-[0.45em] block size-1.5 shrink-0 bg-sacred" />
                    {item}
                  </li>
                ))}
              </ul>
            </InView>
          );
        }
        return null;
      })}
    </>
  );
}

/**
 * A long run of numbered services, each with several paragraphs and lists.
 * The copy reads down the right; on the left a sticky viewer irises open the
 * photo for the service being read and rolls its number. Each service's
 * heading links to its own page where the site has one. Below 1024px each
 * service carries its photo inline instead.
 */
export default function ServiceIndex({
  section,
  page,
  id,
  index,
  total,
  bg,
  copy,
}: {
  section: GuideSection;
  page: GuidePage;
  id: string;
  index: number;
  total: number;
  bg: Bg;
  copy: Copy;
}) {
  const { before, subs, after } = partition(section.blocks);
  const pics = (section._images ?? []).map((k) => library[k]);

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
                  <p className={`gd-curtain font-sans text-base leading-relaxed text-pretty sm:text-lg ${i ? "mt-5" : ""} ${body(bg)}`} style={d(150 + i * 120)}>
                    <Rich text={b.p} copy={copy} />
                  </p>
                </InView>
              ) : null,
            )}
          </div>
        </div>

        <div className="mt-16 lg:mt-24">
          <IndexViewer photos={pics}>
            {subs.map((s, i) => {
              const { prefix, text } = splitLead(s.sub);
              const href = page._hrefs[s.sub];
              const pic = pics[i];
              return (
                <article
                  key={s.sub}
                  data-index-item
                  className={`border-t border-ink/12 py-12 lg:py-16 ${i === subs.length - 1 ? "border-b" : ""}`}
                >
                  {pic ? (
                    <div className="relative mb-8 aspect-[16/10] overflow-hidden bg-ink-700 lg:hidden">
                      <Image src={pic.src} alt={pic.alt} fill sizes="92vw" className="object-cover" />
                    </div>
                  ) : null}
                  <InView>
                    <h3 className="gd-wipe flex items-baseline gap-4 font-display text-[clamp(1.625rem,2.8vw,2.375rem)] leading-[1.12] text-balance" style={d(60)}>
                      {prefix ? <span className="font-sans text-sm tracking-[0.18em] text-sacred tabular-nums">{prefix}</span> : null}{" "}
                      {href ? (
                        <Link href={href} className="group/h underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-[text-decoration-color] duration-300 hover:decoration-sacred">
                          {text}
                          <Arrow className="ml-3 inline-block size-5 -translate-x-1 align-[0.1em] text-sacred opacity-0 transition-[opacity,translate] duration-300 group-hover/h:translate-x-0 group-hover/h:opacity-100" />
                        </Link>
                      ) : (
                        <span>{text}</span>
                      )}
                    </h3>
                  </InView>
                  <Body blocks={s.blocks} copy={copy} />
                </article>
              );
            })}
          </IndexViewer>
        </div>

        {after.length ? <Body blocks={after} copy={copy} /> : null}
      </div>
    </Shell>
  );
}
