import ScrollReveal from "@/components/ScrollReveal";
import SacredFooter from "@/components/sections/SacredFooter";
import type { GuidePageId } from "@/lib/brand";
import { photos } from "../photos";
import Areas from "./Areas";
import ChapterRail from "./ChapterRail";
import Checklist from "./Checklist";
import Closing from "./Closing";
import { getGuidePage, sectionId, type GuideKind, type GuidePage as Page, type GuideSection } from "./content";
import Faq from "./Faq";
import GuideHero from "./GuideHero";
import Lead from "./Lead";
import type { Bg, Copy } from "./parts";
import Prose from "./Prose";
import Rows from "./Rows";
import ServiceIndex from "./ServiceIndex";
import Stack from "./Stack";
import Steps from "./Steps";
import Track from "./Track";
import Why from "./Why";

/**
 * Section backgrounds, in order of preference; each section takes the first
 * that differs from the one above it, so neighbours never share a tone.
 */
const PREFERRED: Record<GuideKind, readonly Bg[]> = {
  stack: ["linen", "paper"],
  index: ["paper", "linen"],
  why: ["ink"],
  steps: ["paper", "linen"],
  rows: ["linen", "paper"],
  areas: ["paper", "linen"],
  faq: ["linen", "paper"],
  track: ["ink"],
  prose: ["paper", "linen"],
  checklist: ["linen", "paper"],
};

function layout(sections: readonly GuideSection[]) {
  let prev: Bg = "linen"; // section 02, the opening copy
  let prose = 0;
  return sections.map((section) => {
    const options = PREFERRED[section._kind];
    const bg = options.find((t) => t !== prev) ?? options[0];
    prev = bg;
    // Prose with a photo alternates its side, so two in a row don't match.
    const flip = section._kind === "prose" && section._images?.length ? prose++ % 2 === 1 : false;
    return { section, bg, flip, id: sectionId(section.heading) };
  });
}

type Props = { section: GuideSection; page: Page; id: string; index: number; total: number; bg: Bg; copy: Copy; flip: boolean };

function Section({ section, page, id, index, total, bg, copy, flip }: Props) {
  const common = { section, id, index, total, bg, copy };
  switch (section._kind) {
    case "stack":
      return <Stack {...common} />;
    case "index":
      return <ServiceIndex {...common} page={page} />;
    case "why":
      return <Why {...common} />;
    case "steps":
      return <Steps {...common} />;
    case "rows":
      return <Rows {...common} />;
    case "areas":
      return <Areas {...common} />;
    case "faq":
      return <Faq {...common} />;
    case "track":
      return <Track {...common} page={page} />;
    case "prose":
      return <Prose {...common} flip={flip} />;
    case "checklist":
      return <Checklist {...common} />;
  }
}

/**
 * One guide page: the client's document, in its own order, word for word.
 * The hero, the rest of the opening copy, each of the document's sections
 * in the layout (and motion) that suits its kind, and the closing band.
 * Every link is root-relative, so the page works on any host.
 */
export default function GuidePage({ id }: { id: GuidePageId }) {
  const page = getGuidePage(id);
  const copy: Copy = { _links: page._links, _emphasis: page._emphasis };
  const sections = layout(page.sections);
  const closingId = sectionId(page.closing.heading);
  // 01 hero, 02 opening copy, then the sections, then the close.
  const total = sections.length + 3;
  const chapters = [
    ...sections.map((s) => ({ id: s.id, label: s.section.heading })),
    { id: closingId, label: page.closing.heading },
  ];

  return (
    <>
      {/* The footer (shared with every page) fades in through data-reveal, which this drives. */}
      <ScrollReveal />
      <ChapterRail chapters={chapters} offset={3} />

      <main id="story" className="bg-paper">
        <GuideHero h1={page.hero.h1} paragraph={page.hero.paragraph} photo={photos[page._hero]} total={total} />
        <Lead blocks={page.lead} photo={photos[page._lead]} copy={copy} total={total} />

        {sections.map((s, i) => (
          <Section key={s.id} section={s.section} page={page} id={s.id} index={i + 3} total={total} bg={s.bg} copy={copy} flip={s.flip} />
        ))}

        <Closing heading={page.closing.heading} blocks={page.closing.blocks} id={closingId} index={total} total={total} copy={copy} />
      </main>

      <SacredFooter />
    </>
  );
}
