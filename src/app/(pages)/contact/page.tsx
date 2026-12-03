import type { CSSProperties } from "react";
import Navbar from "@/components/Navbar";
import ScrollReveal from "@/components/ScrollReveal";
import SacredFooter from "@/components/sections/SacredFooter";
import ClosingBlock from "@/components/pages/ClosingBlock";
import ContactServiceGrid from "@/components/pages/ContactServiceGrid";
import EstimateForm from "@/components/pages/EstimateForm";
import InView from "@/components/pages/InView";
import PageHero from "@/components/pages/PageHero";
import { Eyebrow, H2, LEAD, Labelled, Linked, PAD, SHELL } from "@/components/pages/primitives";
import pages from "@/content/pages.json";
import { contact, heroEntry } from "@/lib/brand";
import { PHONE_RULE, pageMetadata, splitLabel } from "@/lib/page-copy";

const copy = pages.contact;

export const metadata = pageMetadata({
  title: copy.hero.h1,
  description: `${copy.hero.paragraphs[0]} ${copy.hero.paragraphs[1]}`,
  path: "/contact",
});

const ZIP_RULE = { match: "Contact us with your ZIP code", href: "#estimate" };

/** The team card's lines: the phone number is the one people act on. */
function Detail({ line }: { line: string }) {
  const phone = line.includes(contact.phoneDisplay);
  return (
    <li className="border-t border-white/12 py-4 first:border-t-0">
      <p
        className={
          phone
            ? "font-sans text-sm text-white/70 [&_a]:mt-1 [&_a]:block [&_a]:font-display [&_a]:text-[clamp(1.75rem,2.6vw,2.25rem)] [&_a]:font-normal [&_a]:leading-tight [&_a]:no-underline [&_strong]:font-medium [&_strong]:tracking-[0.02em] [&_strong]:text-white"
            : "font-sans text-base leading-relaxed text-pretty text-white/70 [&_strong]:font-medium [&_strong]:text-white"
        }
      >
        <Labelled text={line} rules={[PHONE_RULE]} tone="dark" />
      </p>
    </li>
  );
}

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <ScrollReveal />

      <main id="story" className="bg-paper">
        {/* 01 — Hero, with the team's details alongside */}
        <PageHero
          h1={copy.hero.h1}
          h2={copy.hero.h2}
          paragraphs={copy.hero.paragraphs}
          asideClassName="lg:col-span-6 lg:col-start-7 lg:self-end"
          aside={
            <section
              aria-labelledby="team-heading"
              className="hero-unveil relative border border-white/12 bg-ink-800/80 p-7 backdrop-blur-sm sm:p-10"
            >
              <span aria-hidden className="absolute top-0 left-0 h-0.5 w-24 bg-sacred" />
              <h2 id="team-heading" className="font-display text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[1.08] text-white">
                {copy.team.heading}
              </h2>
              <p className="mt-4 font-sans text-base leading-relaxed text-pretty text-white/70">{copy.team.body}</p>
              <ul className="mt-7 border-y border-white/12">
                {copy.team.details.map((line) => (
                  <Detail key={line} line={line} />
                ))}
              </ul>
              <p className="mt-7 font-sans text-base leading-relaxed text-pretty text-white">{copy.team.outro}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={contact.phoneHref}
                  className="inline-flex h-12 items-center gap-2.5 bg-sacred px-6 font-sans text-sm font-medium text-white transition-colors duration-200 hover:bg-ember"
                >
                  {heroEntry.phoneCta}
                </a>
                <a
                  href="#estimate"
                  className="inline-flex h-12 items-center gap-2.5 border border-white/25 px-6 font-sans text-sm font-medium text-white transition-colors duration-200 hover:border-white/60"
                >
                  {heroEntry.primaryCta}
                </a>
              </div>
            </section>
          }
        />

        {/* 02 — Estimate request */}
        <section id="estimate" aria-labelledby="estimate-heading" className="scroll-mt-20 bg-paper text-ink">
          <div className={`${SHELL} ${PAD}`}>
            <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <div className="lg:sticky lg:top-28">
                  <Eyebrow index="02" />
                  <h2 id="estimate-heading" data-reveal className={`${H2} mt-7`}>
                    {copy.estimate.heading}
                  </h2>
                  {copy.estimate.paragraphs.map((p, i) => (
                    <p key={i} data-reveal className={`${LEAD} ${i ? "mt-4" : "mt-7"} text-ink/70`}>
                      {p}
                    </p>
                  ))}
                  <p data-reveal className="mt-8 border-l-2 border-sacred pl-5 font-sans text-base leading-relaxed text-pretty text-ink">
                    {copy.estimate.outro}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div data-reveal className="border-t-2 border-ink pt-6">
                  <EstimateForm
                    fields={copy.estimate.fields}
                    services={copy.services.items.map((s) => s.title)}
                    submitLabel={heroEntry.primaryCta}
                    phoneHref={contact.phoneHref}
                    phoneLabel={heroEntry.phoneCta}
                    readyNote={copy.team.outro}
                    email={contact.email}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03 — Services to ask about */}
        <section id="services" aria-labelledby="services-heading" className="scroll-mt-20 bg-ink text-white">
          <div className={`${SHELL} ${PAD}`}>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-7">
                <Eyebrow index="03" tone="dark" />
                <h2 id="services-heading" data-reveal className={`${H2} mt-7`}>
                  {copy.services.heading}
                </h2>
              </div>
              <p data-reveal className={`${LEAD} text-white/70 lg:col-span-4 lg:col-start-9 lg:pt-14`}>
                {copy.services.intro}
              </p>
            </div>
            <div className="mt-14 lg:mt-20">
              <ContactServiceGrid items={copy.services.items} actionLabel={heroEntry.primaryCta} />
            </div>
          </div>
        </section>

        {/* 04 — Service areas */}
        <section id="areas" aria-labelledby="areas-heading" className="scroll-mt-20 bg-linen text-ink">
          <div className={`${SHELL} ${PAD}`}>
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <Eyebrow index="04" />
                <h2 id="areas-heading" data-reveal className={`${H2} mt-7`}>
                  {copy.areas.heading}
                </h2>
                <p data-reveal className={`${LEAD} mt-7 text-ink/70`}>
                  {copy.areas.body}
                </p>
              </div>
              <div className="lg:col-span-7 lg:pt-14">
                <p data-reveal className="font-sans text-sm font-medium tracking-[0.02em] text-ink">
                  {copy.areas.listIntro}
                </p>
                <InView as="ul" className="mt-5 flex flex-wrap gap-x-3 gap-y-3">
                  {copy.areas.items.map((place, i) => (
                    <li
                      key={place}
                      className="iv-rise group inline-flex min-h-14 items-center gap-3 border border-ink/15 bg-paper px-5 py-2.5 font-display text-[1.375rem] leading-tight text-ink transition-colors duration-300 hover:border-sacred sm:min-h-16 sm:text-[1.625rem]"
                      style={{ "--d": `${i * 90}ms` } as CSSProperties}
                    >
                      <span
                        aria-hidden
                        className={`block size-2 shrink-0 transition-transform duration-500 group-hover:rotate-45 ${i === 0 ? "bg-sacred" : "bg-ink/30 group-hover:bg-sacred"}`}
                      />
                      {place}
                    </li>
                  ))}
                </InView>
                <p data-reveal className={`${LEAD} mt-10 text-ink/70`}>
                  <Linked text={copy.areas.outro} rules={[ZIP_RULE]} />
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 05 — What happens next */}
        <section id="next-steps" aria-labelledby="steps-heading" className="scroll-mt-20 bg-paper text-ink">
          <div className={`${SHELL} ${PAD}`}>
            <Eyebrow index="05" />
            <h2 id="steps-heading" data-reveal className={`${H2} mt-7 max-w-[40rem]`}>
              {copy.steps.heading}
            </h2>

            <InView as="ol" className="relative mt-14 grid gap-0 lg:mt-20 lg:grid-cols-4 lg:gap-10">
              {/* The line the steps hang from: across at lg, down below it */}
              <span aria-hidden className="absolute top-0 left-[1.1875rem] hidden h-full w-px bg-ink/12 max-lg:block">
                <span className="iv-grow-y block h-full w-px bg-sacred" />
              </span>
              <span aria-hidden className="absolute top-[1.1875rem] left-0 hidden h-px w-full bg-ink/12 lg:block">
                <span className="iv-grow-x block h-px w-full bg-sacred" />
              </span>

              {copy.steps.items.map((step, i) => {
                const { label, rest } = splitLabel(step.title);
                const at = 250 + i * 320;
                return (
                  <li key={step.title} className="relative pb-12 pl-16 last:pb-0 lg:pb-0 lg:pl-0">
                    <span
                      aria-hidden
                      className="iv-light absolute top-0 left-0 flex size-10 items-center justify-center border border-sacred bg-sacred font-sans text-sm font-medium text-white tabular-nums"
                      style={{ "--d": `${at}ms` } as CSSProperties}
                    >
                      {i + 1}
                    </span>
                    <div className="iv-rise lg:pt-20" style={{ "--d": `${at + 120}ms` } as CSSProperties}>
                      <h3>
                        <span className="block font-sans text-[0.6875rem] font-medium tracking-[0.24em] text-sacred uppercase">
                          {label}:
                        </span>{" "}
                        <span className="mt-3 block font-display text-[clamp(1.5rem,2.1vw,1.875rem)] leading-tight text-ink">
                          {rest.trim()}
                        </span>
                      </h3>
                      <p className="mt-4 font-sans text-base leading-relaxed text-pretty text-ink/70">{step.body}</p>
                    </div>
                  </li>
                );
              })}
            </InView>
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
          rules={[PHONE_RULE]}
          kinetic={false}
        />
      </main>

      <SacredFooter />
    </>
  );
}
