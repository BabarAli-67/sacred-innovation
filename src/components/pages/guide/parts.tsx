import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { contact, estimatePath } from "@/lib/brand";
import InView from "../InView";
import { Arrow, Linked } from "../primitives";
import { rulesFor, splitCta, type GuidePage } from "./content";

export type Bg = "paper" | "linen" | "ink";
export type Copy = Pick<GuidePage, "_links" | "_emphasis">;

export const BG: Record<Bg, string> = {
  paper: "bg-paper text-ink",
  linen: "bg-linen text-ink",
  ink: "bg-ink text-white",
};

export const dark = (bg: Bg) => bg === "ink";

/** Body copy colour on each background. */
export const body = (bg: Bg) => (dark(bg) ? "text-white/70" : "text-ink/72");

export const d = (ms: number) => ({ "--d": `${Math.round(ms)}ms` }) as CSSProperties;

/**
 * A sentence from the document with its own phrases linked or set in bold
 * (the phone number everywhere; other links only in the sentence they
 * belong to). The words are untouched.
 */
export function Rich({ text, copy, tone = "light" }: { text: string; copy: Copy; tone?: "light" | "dark" }) {
  const { rules, emphasis } = rulesFor(text, copy);
  return <Linked text={text} rules={rules} emphasis={emphasis} tone={tone} />;
}

/**
 * Section marker: the section's number and the page's last, joined by a
 * rule that draws across. Decorative, so screen readers skip it.
 */
export function Marker({ index, total, bg }: { index: number; total: number; bg: Bg }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <InView className="flex items-center gap-3" rootMargin="0px 0px -8% 0px">
      <p
        aria-hidden
        className={`flex items-center gap-3 font-sans text-[0.6875rem] tracking-[0.26em] tabular-nums ${dark(bg) ? "text-white/55" : "text-ink/50"}`}
      >
        <span className={dark(bg) ? "text-white" : "text-ink"}>{pad(index)}</span>
        <span className="relative block h-px w-12 overflow-hidden">
          <span className={`absolute inset-0 ${dark(bg) ? "bg-white/20" : "bg-ink/15"}`} />
          <span className="gd-rule absolute inset-0 bg-sacred" style={d(150)} />
        </span>
        <span>{pad(total)}</span>
      </p>
    </InView>
  );
}

/**
 * A section heading that wipes in from the left the first time it scrolls
 * into view, after its marker. Every section on these pages opens the same
 * way; what follows the heading is where they differ.
 */
export function Heading({
  id,
  text,
  bg,
  className = "",
  size = "text-[clamp(2rem,4.4vw,3.5rem)]",
}: {
  id: string;
  text: string;
  bg: Bg;
  className?: string;
  size?: string;
}) {
  return (
    <InView className={className}>
      <h2
        id={id}
        className={`gd-wipe font-display leading-[1.05] text-balance ${size} ${dark(bg) ? "text-white" : "text-ink"}`}
        style={d(120)}
      >
        {text}
      </h2>
    </InView>
  );
}

/** The document's "Request a Project Estimate | Call (936) 703-8460": its two actions as buttons. */
export function CtaPair({ text, bg, className = "" }: { text: string; bg: Bg; className?: string }) {
  const [estimate, call] = splitCta(text);
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      <Link
        href={estimatePath}
        className="gd-btn group inline-flex h-13 cursor-pointer items-center gap-3 bg-sacred px-6 font-sans text-sm font-medium text-white outline-none [--gd-fill:#0b0b0b] focus-visible:ring-2 focus-visible:ring-sacred focus-visible:ring-offset-2"
      >
        {estimate}
        <Arrow className="size-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
      </Link>
      <span aria-hidden className={`hidden h-6 w-px sm:block ${dark(bg) ? "bg-white/20" : "bg-ink/20"}`} />
      {call ? (
        <a
          href={contact.phoneHref}
          className={[
            "gd-btn group inline-flex h-13 cursor-pointer items-center border px-6 font-sans text-sm font-medium whitespace-nowrap outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-sacred focus-visible:ring-offset-2",
            dark(bg)
              ? "border-white/25 text-white [--gd-fill:#ffffff] hover:text-ink"
              : "border-ink/25 text-ink [--gd-fill:#0b0b0b] hover:text-white",
          ].join(" ")}
        >
          {call}
        </a>
      ) : null}
    </div>
  );
}

/** The section frame: background, anchor, rhythm. */
export function Shell({
  id,
  bg,
  children,
  className = "",
}: {
  id: string;
  bg: Bg;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      data-chapter
      className={`relative isolate scroll-mt-20 overflow-x-clip ${BG[bg]} ${className}`}
    >
      {children}
    </section>
  );
}
