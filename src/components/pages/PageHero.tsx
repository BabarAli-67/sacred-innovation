import type { CSSProperties, ReactNode } from "react";
import { Eyebrow, KineticTitle, SHELL } from "./primitives";

type Props = {
  h1: string;
  /** Optional: the service detail pages open with the H1 alone. */
  h2?: string;
  paragraphs: readonly string[];
  /** Right-hand column at lg: a photograph, a contact card… */
  aside?: ReactNode;
  /** Full-bleed band under the hero copy (the services marquee). */
  children?: ReactNode;
  /** Grid placement of the aside column at lg. */
  asideClassName?: string;
  /** Size and measure of the H1, for titles much longer than the default. */
  titleClassName?: string;
  /** Words the H1 breaks after from 640px up (see KineticTitle). */
  breakAfter?: readonly string[];
};

/**
 * Opening band shared by the three pages: the H1 rises word by word out of
 * its masks, then the H2 and opening paragraphs follow. Dark at the top so
 * the site's transparent navbar reads over it, and at least a screen tall so
 * the bar has turned solid before any light section reaches it.
 */
export default function PageHero({
  h1,
  h2,
  paragraphs,
  aside,
  children,
  asideClassName = "lg:col-span-7",
  titleClassName = "max-w-[15em] text-[clamp(2.5rem,6.2vw,6.25rem)]",
  breakAfter,
}: Props) {
  const wordCount = h1.split(" ").length;
  // The copy starts as the title's last words are landing.
  const after = (n: number) => ({ "--d": `${Math.round(wordCount * 55 + 380 + n * 110)}ms` }) as CSSProperties;

  return (
    <section aria-labelledby="page-title" className="relative isolate overflow-hidden bg-ink text-white">
      {/* Architectural backdrop: hairline columns and a low warm glow. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(60rem_40rem_at_85%_110%,rgb(227_50_43/0.16),transparent_70%)]" />
        <div className={`${SHELL} grid h-full grid-cols-4 lg:grid-cols-12`}>
          {Array.from({ length: 12 }, (_, i) => (
            <span
              key={i}
              className={[
                "border-l border-white/[0.045]",
                i >= 4 ? "hidden lg:block" : "",
                i === 11 ? "border-r" : "",
              ].join(" ")}
            />
          ))}
        </div>
      </div>

      <div className={`${SHELL} flex min-h-[100svh] flex-col justify-end pt-32 pb-16 sm:pt-36 lg:pb-24`}>
        <Eyebrow index="01" tone="dark" className="rise-in" />

        <KineticTitle
          text={h1}
          id="page-title"
          breakAfter={breakAfter}
          className={`mt-8 font-display leading-[1.02] text-balance text-white ${titleClassName}`}
        />

        <div className="mt-12 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          <div className={aside ? "lg:col-span-5" : "lg:col-span-7"}>
            {h2 ? (
              <h2
                className="rise-in mb-7 font-display text-[clamp(1.5rem,2.5vw,2.25rem)] leading-[1.14] text-balance text-white"
                style={after(0)}
              >
                {h2}
              </h2>
            ) : null}
            <span aria-hidden className="rise-in block h-px w-16 bg-sacred" style={after(1)} />
            {paragraphs.map((p, i) => (
              <p
                key={i}
                className="rise-in mt-6 font-sans text-base leading-relaxed text-pretty text-white/70 sm:text-[1.0625rem]"
                style={after(i + 1)}
              >
                {p}
              </p>
            ))}
          </div>

          {aside ? <div className={asideClassName}>{aside}</div> : null}
        </div>
      </div>

      {children}
    </section>
  );
}
