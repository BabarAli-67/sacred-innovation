import type { CSSProperties } from "react";
import Navbar from "@/components/Navbar";
import ScrollReveal from "@/components/ScrollReveal";
import SacredFooter from "@/components/sections/SacredFooter";
import ImageReveal from "@/components/ui/image-reveal";
import ClosingBlock from "@/components/pages/ClosingBlock";
import ExpandPanels from "@/components/pages/ExpandPanels";
import HeroMedia from "@/components/pages/HeroMedia";
import InView from "@/components/pages/InView";
import PageHero from "@/components/pages/PageHero";
import ServiceAreaMap from "@/components/pages/ServiceAreaMap";
import ServiceRail, { type RailItem } from "@/components/pages/ServiceRail";
import VelocityMarquee from "@/components/pages/VelocityMarquee";
import { photos, servicePhotos } from "@/components/pages/photos";
import { Eyebrow, H2, LEAD, Linked, PAD, SHELL } from "@/components/pages/primitives";
import pages from "@/content/pages.json";
import { ESTIMATE_PATH, PHONE_RULE, pad, pageMetadata, serviceSlug, splitNumber } from "@/lib/page-copy";

const copy = pages.services;

export const metadata = pageMetadata({
  title: copy.hero.h1,
  description: copy.hero.paragraphs[0],
  path: "/services",
});

type Service = (typeof copy.list.items)[number] & { cta?: string };
const services: Service[] = copy.list.items;

const rail: RailItem[] = services.map((s, i) => ({
  id: serviceSlug(s.title),
  num: pad(i),
  label: splitNumber(s.title).text,
}));

const CTA_RULES = [{ match: "Contact Sacred Innovations", href: ESTIMATE_PATH }];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: copy.faq.items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

export default function ServicesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Navbar />
      <ScrollReveal />

      <main id="story" className="bg-paper">
        {/* 01 — Hero, with the service names running beneath */}
        <PageHero
          h1={copy.hero.h1}
          h2={copy.hero.h2}
          paragraphs={copy.hero.paragraphs}
          asideClassName="lg:col-span-7 lg:pt-2"
          aside={
            <HeroMedia
              src={photos.islandKitchen.src}
              alt={photos.islandKitchen.alt}
              priority
              sizes="(min-width: 1440px) 760px, (min-width: 1024px) 54vw, 100vw"
              objectPosition="50% 60%"
              className="aspect-[4/3] w-full sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[26rem]"
            />
          }
        >
          <VelocityMarquee items={services.map((s) => splitNumber(s.title).text)} />
        </PageHero>

        {/* 02 — The ten services */}
        <section id="services-list" aria-labelledby="services-list-heading" className="bg-paper text-ink">
          <div className={`${SHELL} ${PAD}`}>
            <Eyebrow index="02" />
            <h2 id="services-list-heading" data-reveal className={`${H2} mt-7`}>
              {copy.list.heading}
            </h2>

            <div className="mt-12 lg:mt-20 lg:grid lg:grid-cols-12 lg:gap-16">
              <ServiceRail items={rail} labelledBy="services-list-heading" />

              <div className="lg:col-span-9">
                {services.map((s, i) => {
                  const { num, text } = splitNumber(s.title);
                  const slug = serviceSlug(s.title);
                  const flip = i % 2 === 1;
                  return (
                    <article
                      key={slug}
                      id={slug}
                      aria-labelledby={`${slug}-title`}
                      className="scroll-mt-40 border-t border-ink/12 py-16 first:border-t-0 first:pt-6 lg:scroll-mt-24 lg:py-24 lg:first:pt-0"
                    >
                      <div className="flex items-end justify-between gap-6">
                        <h3
                          id={`${slug}-title`}
                          data-reveal
                          className="max-w-[22ch] font-display text-[clamp(1.875rem,3.6vw,3.25rem)] leading-[1.05] text-balance"
                        >
                          <span className="text-sacred">{num}.</span> {text}
                        </h3>
                        <span
                          aria-hidden
                          className="hidden font-display text-[clamp(4rem,8vw,7.5rem)] leading-[0.8] text-transparent [-webkit-text-stroke:1px_rgb(11_11_11/0.18)] sm:block"
                        >
                          {pad(i)}
                        </span>
                      </div>

                      <div className="mt-10 grid gap-10 md:grid-cols-9 md:gap-12">
                        <div className={`md:col-span-4 ${flip ? "md:order-2" : ""}`}>
                          <div className="md:sticky md:top-28">
                            <ImageReveal
                              src={servicePhotos[i].src}
                              alt={servicePhotos[i].alt}
                              sizes="(min-width: 1440px) 420px, (min-width: 1024px) 29vw, (min-width: 768px) 42vw, 100vw"
                              className="aspect-[4/3] md:aspect-[4/5]"
                            />
                          </div>
                        </div>

                        <div className="md:col-span-5">
                          {s.paragraphs.map((p, j) => (
                            <p key={j} data-reveal className={`${LEAD} ${j ? "mt-5" : ""} text-ink/70`}>
                              {p}
                            </p>
                          ))}

                          <p data-reveal className="mt-9 font-sans text-sm font-medium tracking-[0.02em] text-ink">
                            {s.listIntro}
                          </p>
                          <InView as="ul" className="mt-4 flex flex-wrap gap-2">
                            {s.bullets.map((b, k) => (
                              <li
                                key={b}
                                className="iv-rise inline-flex items-center gap-2.5 border border-ink/14 bg-paper px-3.5 py-2 font-sans text-[0.9375rem] text-ink transition-colors duration-300 hover:border-sacred"
                                style={{ "--d": `${k * 55}ms` } as CSSProperties}
                              >
                                <span aria-hidden className="block size-1.5 shrink-0 bg-sacred" />
                                {b}
                              </li>
                            ))}
                          </InView>

                          <p data-reveal className={`${LEAD} mt-9 text-ink/70`}>
                            {s.outro}
                          </p>

                          {s.cta ? (
                            <p data-reveal className="mt-7 border-l-2 border-sacred pl-5 font-sans text-lg leading-relaxed text-pretty text-ink">
                              <strong className="font-semibold">
                                <Linked text={s.cta} rules={CTA_RULES} />
                              </strong>
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 03 — Why choose */}
        <section id="why" aria-labelledby="why-heading" className="scroll-mt-20 bg-ink text-white">
          <div className={`${SHELL} ${PAD}`}>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-6">
                <Eyebrow index="03" tone="dark" />
                <h2 id="why-heading" data-reveal className={`${H2} mt-7`}>
                  {copy.why.heading}
                </h2>
              </div>
              <div className="lg:col-span-5 lg:col-start-8 lg:pt-14">
                {copy.why.paragraphs.map((p, i) => (
                  <p key={i} data-reveal className={`${LEAD} ${i ? "mt-4" : ""} text-white/70`}>
                    {p}
                  </p>
                ))}
              </div>
            </div>

            <div className="mt-14 lg:mt-20">
              <ExpandPanels
                items={copy.why.items}
                images={[photos.planning, photos.bathroom, photos.floor, photos.darkKitchen, photos.cabinetry]}
              />
            </div>
          </div>
        </section>

        {/* 04 — Service areas */}
        <section id="areas" aria-labelledby="areas-heading" className="scroll-mt-20 bg-linen text-ink">
          <div className={`${SHELL} ${PAD}`}>
            <ServiceAreaMap
              listIntro={copy.areas.listIntro}
              items={copy.areas.items}
              outro={
                <Linked
                  text={copy.areas.outro}
                  rules={[{ match: "contact us with your property ZIP code", href: ESTIMATE_PATH }]}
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

        {/* 05 — FAQ */}
        <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-20 bg-paper text-ink">
          <div className={`${SHELL} ${PAD}`}>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-4">
                <Eyebrow index="05" />
                <h2 id="faq-heading" data-reveal className={`${H2} mt-7`}>
                  {copy.faq.heading}
                </h2>
              </div>

              <div className="lg:col-span-8">
                <div className="border-t border-ink/12">
                  {copy.faq.items.map((item, i) => (
                    <details key={item.q} data-reveal className="faq-item group border-b border-ink/12">
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 transition-colors duration-200 hover:text-ink/70 sm:py-7">
                        <span className="flex gap-5">
                          <span aria-hidden className="mt-2 w-6 shrink-0 font-sans text-[0.6875rem] tracking-[0.2em] text-sacred tabular-nums">
                            {pad(i)}
                          </span>
                          <h3 className="font-display text-[clamp(1.125rem,1.9vw,1.5rem)] leading-snug text-balance">
                            {item.q}
                          </h3>
                        </span>
                        <span aria-hidden className="relative mt-1.5 block size-4 shrink-0">
                          <span className="absolute top-1/2 left-0 h-px w-4 -translate-y-1/2 bg-sacred" />
                          <span className="faq-plus absolute top-0 left-1/2 h-4 w-px -translate-x-1/2 bg-sacred transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]" />
                        </span>
                      </summary>
                      <div className="pb-7 pl-11">
                        <p className="max-w-[46rem] font-sans text-base leading-relaxed text-pretty text-ink/70">
                          <Linked text={item.a} rules={[PHONE_RULE, { match: "contact page", href: "/contact" }]} />
                        </p>
                      </div>
                    </details>
                  ))}
                </div>
              </div>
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
          rules={[PHONE_RULE, { match: "contact Sacred Innovations", href: ESTIMATE_PATH }]}
        />
      </main>

      <SacredFooter />
    </>
  );
}
