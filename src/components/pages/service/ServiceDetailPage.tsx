import ScrollReveal from "@/components/ScrollReveal";
import SacredFooter from "@/components/sections/SacredFooter";
import type { ServicePageId } from "@/lib/brand";
import { pad } from "@/lib/page-copy";
import HeroMedia from "../HeroMedia";
import PageHero from "../PageHero";
import { photos } from "../photos";
import { faqJsonLd, getServicePage, type Section, type SectionKind } from "./content";
import Intro from "./Intro";
import { Areas, Closing, Factors, Faq, Prose, Steps, Why, type Bg } from "./Sections";

/**
 * Section backgrounds, in order of preference; each section takes the first
 * that differs from the one above it, so neighbours never share a tone.
 */
const PREFERRED: Record<SectionKind, readonly Bg[]> = {
  prose: ["paper", "linen"],
  factors: ["linen", "paper"],
  why: ["ink"],
  steps: ["ink", "paper"],
  areas: ["linen", "paper"],
  faq: ["paper", "linen"],
};

function withBackgrounds(sections: readonly Section[]) {
  const out: { section: Section; bg: Bg }[] = [];
  let prev: Bg = "paper"; // the opening copy
  for (const section of sections) {
    const options = PREFERRED[section._kind];
    const bg = options.find((t) => t !== prev) ?? options[0];
    out.push({ section, bg });
    prev = bg;
  }
  return out;
}

const RENDER = { prose: Prose, factors: Factors, why: Why, steps: Steps, areas: Areas, faq: Faq } as const;

/**
 * One service detail page: the client's document for that service, in its
 * own order, word for word. The hero, the opening statement, then each of
 * the document's sections in the layout that suits its kind, and the
 * closing band.
 */
export default function ServiceDetailPage({ id }: { id: ServicePageId }) {
  const page = getServicePage(id);
  const rules = page._links;
  const emphasis = page._emphasis;
  const hero = photos[page._hero];
  const faq = faqJsonLd(page.sections.find((s) => s._kind === "faq"));
  const sections = withBackgrounds(page.sections);
  const long = page.hero.h1.length > 48;

  return (
    <>
      {faq ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} /> : null}
      <ScrollReveal />

      <main id="story" className="bg-paper">
        {/* 01 — Hero */}
        <PageHero
          h1={page.hero.h1}
          paragraphs={[page.hero.paragraph]}
          breakAfter={page._breaks}
          titleClassName={
            long
              ? "max-w-[19em] text-[clamp(2.125rem,4.9vw,4.75rem)]"
              : "max-w-[13em] text-[clamp(2.5rem,6.2vw,6.25rem)]"
          }
          aside={
            <HeroMedia
              src={hero.src}
              alt={hero.alt}
              priority
              sizes="(min-width: 1440px) 760px, (min-width: 1024px) 54vw, 100vw"
              objectPosition="50% 60%"
              className="aspect-[4/3] w-full sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[24rem]"
            />
          }
        />

        {/* 02 — Opening copy */}
        <Intro blocks={page.intro} photos={page._intro} rules={rules} emphasis={emphasis} />

        {/* 03… — The document's sections */}
        {sections.map(({ section, bg }, i) => {
          const Render = RENDER[section._kind];
          return (
            <Render
              key={section.heading}
              section={section}
              index={pad(i + 2)}
              bg={bg}
              rules={rules}
              emphasis={emphasis}
            />
          );
        })}

        {/* Closing */}
        <Closing
          heading={page.closing.heading}
          blocks={page.closing.blocks}
          index={pad(sections.length + 2)}
          rules={rules}
          emphasis={emphasis}
        />
      </main>

      <SacredFooter />
    </>
  );
}
