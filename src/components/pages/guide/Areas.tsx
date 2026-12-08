import InView from "../InView";
import { SHELL } from "../primitives";
import type { GuideSection } from "./content";
import AreaRadar from "./AreaRadar";
import { body, d, Heading, Marker, Rich, Shell, type Bg, type Copy } from "./parts";

/** Service area: the copy (and its list, where there is one) beside the radar. */
export default function Areas({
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
  const before = at < 0 ? section.blocks : section.blocks.slice(0, at);
  const list = at < 0 ? null : (section.blocks[at] as { intro?: string; list: string[] });
  const after = at < 0 ? [] : section.blocks.slice(at + 1);
  const para = (text: string, i: number, key: string) => (
    <InView key={key}>
      <p className={`gd-curtain mt-6 font-sans text-base leading-relaxed text-pretty sm:text-lg ${body(bg)}`} style={d(160 + i * 110)}>
        <Rich text={text} copy={copy} />
      </p>
    </InView>
  );

  return (
    <Shell id={id} bg={bg}>
      <div className={`${SHELL} py-24 lg:py-36`}>
        <AreaRadar
          tone={bg === "linen" ? "linen" : "paper"}
          listIntro={list?.intro}
          items={list?.list}
          after={after.map((b, i) => ("p" in b ? para(b.p, i, `a${i}`) : null))}
        >
          <Marker index={index} total={total} bg={bg} />
          <Heading id={`${id}-heading`} text={section.heading} bg={bg} className="mt-8" size="text-[clamp(2rem,3.8vw,3.125rem)]" />
          {before.map((b, i) => ("p" in b ? para(b.p, i, `b${i}`) : null))}
        </AreaRadar>
      </div>
    </Shell>
  );
}
