import Image from "next/image";
import Link from "next/link";
import InView from "../InView";
import { photos as library } from "../photos";
import { Arrow, SHELL } from "../primitives";
import { partition, type GuidePage, type GuideSection } from "./content";
import HorizontalTrack from "./HorizontalTrack";
import { d, Heading, Marker, Rich, Shell, type Bg, type Copy } from "./parts";

/**
 * Services as a sideways ride on a dark stage: the heading and lead-in, then
 * the cards travel across the screen as the page scrolls down (from 1024px),
 * their photos drifting inside the frames. Each card's heading links to the
 * service's own page. Below 1024px they are a row to swipe; with reduced
 * motion, a grid.
 */
export default function Track({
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
  const { before, subs } = partition(section.blocks);
  const pics = (section._images ?? []).map((k) => library[k]);

  return (
    <Shell id={id} bg={bg}>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(48rem_28rem_at_0%_100%,rgb(227_50_43/0.12),transparent_70%)]" />
      <div className={`${SHELL} pt-24 lg:pt-36`}>
        <Marker index={index} total={total} bg={bg} />
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Heading id={`${id}-heading`} text={section.heading} bg={bg} className="lg:col-span-7" />
          <div className="self-end lg:col-span-5">
            {before.map((b, i) =>
              "p" in b ? (
                <InView key={i}>
                  <p className="gd-curtain font-sans text-base leading-relaxed text-pretty text-white/70 sm:text-lg" style={d(160)}>
                    <Rich text={b.p} copy={copy} tone="dark" />
                  </p>
                </InView>
              ) : null,
            )}
          </div>
        </div>
      </div>

      <div className="pt-14 pb-24 lg:pb-36">
        <HorizontalTrack>
          <ul
            data-row
            className="flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:none] sm:scroll-px-10 sm:px-10 lg:mx-auto lg:grid lg:max-w-[90rem] lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-14 lg:pb-0"
          >
            {subs.map((s, i) => {
              const pic = pics[i];
              const href = page._hrefs[s.sub];
              return (
                <li
                  key={s.sub}
                  className="group relative flex w-[min(82vw,22rem)] shrink-0 snap-start flex-col border border-white/10 bg-white/[0.03] transition-colors duration-500 hover:border-white/25 lg:w-auto [[data-armed]_&]:w-[26rem] xl:[[data-armed]_&]:w-[28rem]"
                >
                  {pic ? (
                    <div className="relative aspect-[16/10] overflow-hidden bg-ink-700">
                      <div data-drift className="absolute inset-y-0 -right-[8%] -left-[8%]">
                        <Image
                          src={pic.src}
                          alt={pic.alt}
                          fill
                          sizes="(min-width: 1280px) 448px, (min-width: 1024px) 416px, 82vw"
                          className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                        />
                      </div>
                      <span aria-hidden className="absolute top-4 left-4 bg-ink/80 px-2.5 py-1 font-sans text-[0.6875rem] tracking-[0.22em] text-white tabular-nums backdrop-blur-sm">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-7 sm:p-8">
                    <h3 className="font-display text-[clamp(1.375rem,1.9vw,1.75rem)] leading-tight text-balance text-white">
                      {href ? (
                        <Link href={href} className="underline decoration-transparent decoration-1 underline-offset-[0.2em] transition-[text-decoration-color] duration-300 outline-none group-hover:decoration-sacred focus-visible:decoration-sacred">
                          {s.sub}
                        </Link>
                      ) : (
                        s.sub
                      )}
                    </h3>
                    {s.blocks.map((b, k) =>
                      "p" in b ? (
                        <p key={k} className="mt-4 font-sans text-[0.9375rem] leading-relaxed text-pretty text-white/65">
                          <Rich text={b.p} copy={copy} tone="dark" />
                        </p>
                      ) : null,
                    )}
                    {href ? (
                      <span aria-hidden className="mt-auto flex items-center gap-3 pt-7 text-sacred">
                        <span className="block h-px w-8 origin-left bg-sacred transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-[1.75]" />
                        <Arrow className="size-4 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-5" />
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </HorizontalTrack>
      </div>
    </Shell>
  );
}
