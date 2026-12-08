import InView from "../InView";
import type { Photo } from "../photos";
import { SHELL } from "../primitives";
import type { Block } from "./content";
import { CtaPair, d, Marker, Rich, type Copy } from "./parts";
import SlitImage from "./SlitImage";

/**
 * 02 — the rest of the opening copy. A photograph opens from a slit on the
 * left (sticky from 1024px) while, on the right, each paragraph lowers into
 * view like a blind, the first set large. Phrases the document sets in bold
 * pick up a highlighter stroke once they are in. The document's actions
 * close it.
 */
export default function Lead({
  blocks,
  photo,
  copy,
  total,
}: {
  blocks: readonly Block[];
  photo: Photo;
  copy: Copy;
  total: number;
}) {
  const paragraphs = blocks.filter((b): b is { p: string } => "p" in b);
  const cta = blocks.find((b): b is { cta: string } => "cta" in b);

  return (
    <div className="relative isolate overflow-x-clip bg-linen text-ink">
      <div className={`${SHELL} py-24 lg:py-36`}>
        <Marker index={2} total={total} bg="linen" />

        <div className="mt-12 grid gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SlitImage
                photo={photo}
                sizes="(min-width: 1440px) 520px, (min-width: 1024px) 38vw, 92vw"
                className="aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5]"
              />
            </div>
          </div>

          <div className="lg:col-span-7 lg:pt-4">
            {paragraphs.map((b, i) => (
              <InView key={i} className={i ? "mt-8" : ""}>
                <p
                  className={[
                    "gd-curtain gd-copy text-pretty",
                    i === 0
                      ? "font-display text-[clamp(1.375rem,2.3vw,2.125rem)] leading-[1.3] text-ink"
                      : "font-sans text-base leading-relaxed text-ink/72 sm:text-lg",
                  ].join(" ")}
                  style={d(80)}
                >
                  <Rich text={b.p} copy={copy} />
                </p>
              </InView>
            ))}

            {cta ? (
              <InView className={paragraphs.length ? "mt-12" : ""}>
                <div className="gd-slide" style={d(150)}>
                  <CtaPair text={cta.cta} bg="linen" />
                </div>
              </InView>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
