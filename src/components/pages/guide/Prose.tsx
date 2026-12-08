import { Fragment } from "react";
import InView from "../InView";
import { photos as library } from "../photos";
import { SHELL } from "../primitives";
import type { GuideSection } from "./content";
import { body, d, Heading, Marker, Rich, Shell, type Bg, type Copy } from "./parts";
import ReadingFocus from "./ReadingFocus";
import ZoomImage from "./ZoomImage";

/** Sentences of a paragraph, split after . ? or ! followed by a space; joined with spaces they are the paragraph. */
const sentences = (text: string) => text.split(/(?<=[.?!])\s+(?=[A-Z"(])/);

/**
 * Plain paragraphs under a heading, in one of two settings so neighbouring
 * prose sections never look alike:
 *
 *  - with a photo: the photo sits beside the copy (sticky from 1024px) and
 *    pulls back from a close crop over the section, the paragraphs wiping
 *    in from the left; `flip` puts the photo on the right;
 *  - without: the first paragraph is set large and read sentence by
 *    sentence as it passes (the others recede), the rest in two columns.
 */
export default function Prose({
  section,
  id,
  index,
  total,
  bg,
  copy,
  flip = false,
}: {
  section: GuideSection;
  id: string;
  index: number;
  total: number;
  bg: Bg;
  copy: Copy;
  flip?: boolean;
}) {
  const paragraphs = section.blocks.filter((b): b is { p: string } => "p" in b).map((b) => b.p);
  const photo = section._images?.[0] ? library[section._images[0]] : null;

  if (!photo) {
    const [first, ...rest] = paragraphs;
    return (
      <Shell id={id} bg={bg}>
        <div className={`${SHELL} py-24 lg:py-36`}>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <Marker index={index} total={total} bg={bg} />
                <Heading id={`${id}-heading`} text={section.heading} bg={bg} className="mt-8" size="text-[clamp(2rem,3.4vw,2.875rem)]" />
              </div>
            </div>
            <div className="lg:col-span-8">
              {first ? (
                <ReadingFocus className="font-display text-[clamp(1.5rem,2.5vw,2.25rem)] leading-[1.3] text-pretty text-ink">
                  {sentences(first).map((s, i, all) => (
                    <Fragment key={i}>
                      <span className="gd-sentence">
                        <Rich text={s} copy={copy} />
                      </span>
                      {i < all.length - 1 ? " " : null}
                    </Fragment>
                  ))}
                </ReadingFocus>
              ) : null}
              {rest.length ? (
                <InView className="mt-12 gap-10 border-t border-ink/12 pt-10 lg:columns-2">
                  {rest.map((p, i) => (
                    <p key={i} className={`gd-wipe font-sans text-base leading-relaxed text-pretty sm:text-lg ${body(bg)} ${i ? "mt-6" : ""}`} style={d(100 + i * 140)}>
                      <Rich text={p} copy={copy} />
                    </p>
                  ))}
                </InView>
              ) : null}
            </div>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell id={id} bg={bg}>
      <div className={`${SHELL} py-24 lg:py-36`}>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className={flip ? "lg:order-2 lg:col-span-5 lg:col-start-8 lg:row-start-1" : "lg:col-span-5"}>
            <div className="lg:sticky lg:top-28">
              <ZoomImage photo={photo} sizes="(min-width: 1440px) 520px, (min-width: 1024px) 38vw, 92vw" className="aspect-[5/4] lg:aspect-[4/5]" />
            </div>
          </div>
          <div className={flip ? "lg:order-1 lg:col-span-6 lg:col-start-1 lg:row-start-1" : "lg:col-span-6 lg:col-start-7"}>
            <Marker index={index} total={total} bg={bg} />
            <Heading id={`${id}-heading`} text={section.heading} bg={bg} className="mt-8" size="text-[clamp(2rem,3.8vw,3.125rem)]" />
            {paragraphs.map((p, i) => (
              <InView key={i} className={i ? "mt-6" : "mt-10"}>
                <p
                  className={`gd-wipe font-sans leading-relaxed text-pretty ${i === 0 ? "text-lg text-ink sm:text-xl" : `text-base sm:text-lg ${body(bg)}`}`}
                  style={d(120)}
                >
                  <Rich text={p} copy={copy} />
                </p>
              </InView>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}
