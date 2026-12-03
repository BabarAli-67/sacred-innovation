import { type LinkRule } from "@/lib/page-copy";
import { Eyebrow, Linked, SHELL } from "./primitives";
import Signoff from "./Signoff";

type Props = {
  index: string;
  id: string;
  heading: string;
  paragraphs: readonly string[];
  /** The document's bold call to action. */
  cta: string;
  /** Lines between the call to action and the sign-off. */
  after?: readonly string[];
  signoff: readonly string[];
  rules: LinkRule[];
  kinetic?: boolean;
};

/**
 * Closing band for each page: the heading, the document's closing copy with
 * its bold call to action (phone number and estimate phrases linked in
 * place), then the brand sign-off set large.
 */
export default function ClosingBlock({ index, id, heading, paragraphs, cta, after = [], signoff, rules, kinetic = true }: Props) {
  return (
    <section aria-labelledby={id} className="relative isolate overflow-hidden bg-ink text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50rem_30rem_at_10%_0%,rgb(227_50_43/0.12),transparent_70%)]"
      />
      <div className={`${SHELL} pt-24 pb-20 lg:pt-36 lg:pb-28`}>
        <Eyebrow index={index} tone="dark" />

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <h2
            id={id}
            data-reveal
            className="font-display text-[clamp(2.25rem,5.2vw,4.75rem)] leading-[1.02] text-balance lg:col-span-7"
          >
            {heading}
          </h2>

          <div className="lg:col-span-5 lg:pt-3">
            {paragraphs.map((p, i) => (
              <p
                key={i}
                data-reveal
                className={`${i ? "mt-5" : ""} font-sans text-base leading-relaxed text-pretty text-white/70 sm:text-lg`}
              >
                {p}
              </p>
            ))}
            <p
              data-reveal
              className="mt-8 border-l-2 border-sacred pl-5 font-sans text-lg leading-relaxed text-pretty text-white sm:text-xl"
            >
              <strong className="font-semibold">
                <Linked text={cta} rules={rules} tone="dark" />
              </strong>
            </p>
            {after.map((line) => (
              <p key={line} data-reveal className="mt-6 font-sans text-base leading-relaxed text-white/70 sm:text-lg">
                {line}
              </p>
            ))}
          </div>
        </div>

        <div className="mt-20 border-t border-white/12 pt-12 lg:mt-28 lg:pt-16">
          <Signoff lines={signoff} kinetic={kinetic} />
        </div>
      </div>
    </section>
  );
}
