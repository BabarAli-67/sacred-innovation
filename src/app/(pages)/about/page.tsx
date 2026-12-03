import type { CSSProperties } from "react";
import Navbar from "@/components/Navbar";
import ScrollReveal from "@/components/ScrollReveal";
import SacredFooter from "@/components/sections/SacredFooter";
import ClosingBlock from "@/components/pages/ClosingBlock";
import HeroMedia from "@/components/pages/HeroMedia";
import InView from "@/components/pages/InView";
import PageHero from "@/components/pages/PageHero";
import ServiceAreaMap from "@/components/pages/ServiceAreaMap";
import ServicesPreviewList from "@/components/pages/ServicesPreviewList";
import ValuesStory from "@/components/pages/ValuesStory";
import { photos } from "@/components/pages/photos";
import { Eyebrow, H2, LEAD, Linked, PAD, SHELL } from "@/components/pages/primitives";
import pages from "@/content/pages.json";
import { ESTIMATE_PATH, PHONE_RULE, pad, pageMetadata, serviceSlug } from "@/lib/page-copy";

const copy = pages.about;

export const metadata = pageMetadata({
  title: copy.hero.h1,
  description: copy.hero.paragraphs[0],
  path: "/about",
});

/** The About list's eight services, in order, are /services items 1–8. */
const serviceHrefs = pages.services.list.items
  .slice(0, copy.services.items.length)
  .map((s) => `/services#${serviceSlug(s.title)}`);

const servicePreviews = [
  photos.kitchen,
  photos.bathroom,
  photos.floor,
  photos.surfaces,
  photos.cabinetry,
  photos.completed,
  photos.outdoor,
  photos.handyman,
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <ScrollReveal />

      <main id="story" className="bg-paper">
        {/* 01 — Hero */}
        <PageHero
          h1={copy.hero.h1}
          h2={copy.hero.h2}
          paragraphs={copy.hero.paragraphs}
          asideClassName="lg:col-span-7 lg:pt-2"
          aside={
            <HeroMedia
              src={photos.luxuryHome.src}
              alt={photos.luxuryHome.alt}
              priority
              sizes="(min-width: 1440px) 760px, (min-width: 1024px) 54vw, 100vw"
              objectPosition="55% 55%"
              className="aspect-[4/3] w-full sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[26rem]"
            />
          }
        />

        {/* 02 — Approach and the three values */}
        <section id="approach" aria-labelledby="approach-heading" className="scroll-mt-20 bg-paper text-ink">
          <div className={`${SHELL} ${PAD}`}>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <Eyebrow index="02" />
                <h2 id="approach-heading" data-reveal className={`${H2} mt-7`}>
                  {copy.approach.heading}
                </h2>
              </div>
              <div className="lg:col-span-7 lg:pt-14">
                {copy.approach.paragraphs.map((p, i) => (
                  <p key={i} data-reveal className={`${LEAD} ${i ? "mt-6" : ""} text-ink/70`}>
                    {p}
                  </p>
                ))}
              </div>
            </div>

            <p
              data-reveal
              className="mt-20 max-w-[40rem] border-l-2 border-sacred pl-5 font-display text-[clamp(1.375rem,2.2vw,1.875rem)] leading-snug text-ink lg:mt-28"
            >
              {copy.approach.valuesIntro}
            </p>

            <div className="mt-6 lg:mt-0">
              <ValuesStory
                values={copy.approach.values}
                images={[photos.floor, photos.cabinetry, photos.completed]}
              />
            </div>
          </div>
        </section>

        {/* 03 — Services */}
        <section id="services" aria-labelledby="services-heading" className="scroll-mt-20 bg-ink text-white">
          <div className={`${SHELL} ${PAD}`}>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-6">
                <Eyebrow index="03" tone="dark" />
                <h2 id="services-heading" data-reveal className={`${H2} mt-7`}>
                  {copy.services.heading}
                </h2>
              </div>
              <p data-reveal className={`${LEAD} text-white/70 lg:col-span-5 lg:col-start-8 lg:pt-14`}>
                {copy.services.intro}
              </p>
            </div>

            <div className="mt-14 lg:mt-20">
              <ServicesPreviewList items={copy.services.items} hrefs={serviceHrefs} images={servicePreviews} />
            </div>

            <p data-reveal className={`${LEAD} mt-12 max-w-[44rem] text-white/70`}>
              {copy.services.outro}
            </p>
          </div>
        </section>

        {/* 04 — Service area */}
        <section id="areas" aria-labelledby="areas-heading" className="scroll-mt-20 bg-linen text-ink">
          <div className={`${SHELL} ${PAD}`}>
            <ServiceAreaMap
              listIntro={copy.areas.listIntro}
              items={copy.areas.items}
              outro={
                <Linked
                  text={copy.areas.outro}
                  rules={[{ match: "Contact us with your ZIP code", href: ESTIMATE_PATH }]}
                />
              }
            >
              <Eyebrow index="04" />
              <h2 id="areas-heading" data-reveal className={`${H2} mt-7`}>
                {copy.areas.heading}
              </h2>
              <p data-reveal className={`${LEAD} mt-7 text-ink/70`}>
                {copy.areas.body}
              </p>
            </ServiceAreaMap>
          </div>
        </section>

        {/* 05 — Why choose */}
        <section id="why" aria-labelledby="why-heading" className="scroll-mt-20 bg-paper text-ink">
          <div className={`${SHELL} ${PAD}`}>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <Eyebrow index="05" />
                <h2 id="why-heading" data-reveal className={`${H2} mt-7`}>
                  {copy.why.heading}
                </h2>
                <p data-reveal className={`${LEAD} mt-7 text-ink/70`}>
                  {copy.why.body}
                </p>
                <p data-reveal className="mt-10 font-display text-[clamp(1.375rem,2.2vw,1.875rem)] text-ink">
                  {copy.why.listIntro}
                </p>
              </div>

              <InView as="ol" className="grid content-start border-t border-ink/12 sm:grid-cols-2 lg:col-span-7">
                {copy.why.items.map((item, i) => (
                  <li
                    key={item}
                    className="flex gap-5 border-b border-ink/12 py-7 sm:odd:border-r sm:odd:pr-8 sm:even:pl-8"
                    style={{ "--d": `${150 + i * 140}ms` } as CSSProperties}
                  >
                    <span
                      aria-hidden
                      className="iv-light relative flex size-11 shrink-0 items-center justify-center border border-sacred bg-sacred text-white"
                      style={{ "--d": `${150 + i * 140}ms` } as CSSProperties}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" className="size-5">
                        <path
                          d="M5 12.5l4.5 4.5L19 7.5"
                          pathLength={1}
                          className="iv-draw"
                          style={{ "--d": `${350 + i * 140}ms` } as CSSProperties}
                        />
                      </svg>
                    </span>
                    <div className="iv-rise" style={{ "--d": `${200 + i * 140}ms` } as CSSProperties}>
                      <span aria-hidden className="font-sans text-[0.6875rem] tracking-[0.22em] text-ink/40 tabular-nums">
                        {pad(i)}
                      </span>
                      <p className="mt-1.5 font-sans text-base leading-relaxed text-pretty text-ink sm:text-[1.0625rem]">{item}</p>
                    </div>
                  </li>
                ))}
              </InView>
            </div>
          </div>
        </section>

        {/* 06 — Closing */}
        <ClosingBlock
          index="06"
          id="closing-heading"
          heading={copy.closing.heading}
          paragraphs={copy.closing.paragraphs}
          cta={copy.closing.cta}
          after={copy.closing.after}
          signoff={copy.closing.signoff}
          rules={[PHONE_RULE, { match: "request a project estimate", href: ESTIMATE_PATH }]}
        />
      </main>

      <SacredFooter />
    </>
  );
}
