import Link from "next/link";
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { splitLabel, type LinkRule } from "@/lib/page-copy";

/* Layout rhythm shared with the home page's sections. */
export const SHELL = "mx-auto w-full max-w-[90rem] px-6 sm:px-10 lg:px-14";
export const PAD = "py-24 lg:py-36";
export const H2 = "font-display text-[clamp(1.875rem,4.2vw,3.25rem)] leading-[1.06] text-balance";
export const LEAD = "font-sans text-base leading-relaxed text-pretty sm:text-lg";

type Tone = "dark" | "light";

/**
 * Section marker: the site's red square and a section number, nothing else.
 * Decorative, so screen readers skip it and go straight to the heading.
 */
export function Eyebrow({ index, tone = "light", className = "" }: { index: string; tone?: Tone; className?: string }) {
  return (
    <p
      aria-hidden
      data-reveal
      className={[
        "font-sans text-[0.6875rem] tracking-[0.26em] uppercase",
        tone === "dark" ? "text-white/55" : "text-ink/50",
        className,
      ].join(" ")}
    >
      <span className="mr-3 inline-block h-[0.4rem] w-[0.4rem] translate-y-[-0.1rem] bg-sacred" />
      {index}
    </p>
  );
}

/**
 * A heading whose words rise out of individual masks on load (CSS only, see
 * .kt-word in pages.css). The spaces stay real text nodes between the word
 * boxes, so the heading's text is exactly the string passed in. A lone dash
 * is kept on the line of the word before it, so no line starts with "–".
 */
export function KineticTitle({
  text,
  as: Tag = "h1",
  id,
  className = "",
  delay = 0,
  breakAfter = [],
}: {
  text: string;
  as?: "h1" | "h2" | "p";
  id?: string;
  className?: string;
  /** Offset, in words, so a second line can follow the first. */
  delay?: number;
  /**
   * Words after which the line breaks from 640px up (the space stays, so
   * the heading's text is unchanged). For a long title whose halves read
   * as two lines.
   */
  breakAfter?: readonly string[];
}) {
  // Word groups: normally one word each; a lone dash joins the group before.
  const groups: { start: number; words: string[] }[] = [];
  let index = 0;
  for (const word of text.split(" ")) {
    const last = groups[groups.length - 1];
    if (last && /^[–—-]$/.test(word)) last.words.push(word);
    else groups.push({ start: index, words: [word] });
    index += 1;
  }
  const word = (w: string, i: number) => (
    <span className="kt-word">
      <span className="kt-inner" style={{ "--kt-i": i + delay } as CSSProperties}>
        {w}
      </span>
    </span>
  );
  return (
    <Tag id={id} className={className}>
      {groups.map((g, gi) => (
        <Fragment key={g.start}>
          {g.words.length > 1 ? (
            <span className="whitespace-nowrap">
              {g.words.map((w, wi) => (
                <Fragment key={wi}>
                  {wi ? " " : null}
                  {word(w, g.start + wi)}
                </Fragment>
              ))}
            </span>
          ) : (
            word(g.words[0], g.start)
          )}
          {gi < groups.length - 1 ? " " : null}
          {gi < groups.length - 1 && breakAfter.includes(g.words[g.words.length - 1]) ? (
            <br className="hidden sm:inline" />
          ) : null}
        </Fragment>
      ))}
    </Tag>
  );
}

const linkClass: Record<Tone, string> = {
  light:
    "rounded-[1px] font-medium text-ink underline decoration-sacred decoration-[0.08em] underline-offset-[0.22em] transition-colors duration-200 hover:text-ember",
  dark: "rounded-[1px] font-medium text-white underline decoration-sacred decoration-[0.08em] underline-offset-[0.22em] transition-colors duration-200 hover:text-sacred",
};

const emphasisClass: Record<Tone, string> = {
  light: "font-semibold text-ink",
  dark: "font-semibold text-white",
};

/**
 * Renders a sentence from the document with some of its own phrases turned
 * into links (the phone number, "request a project estimate", "contact
 * page"…). The words are untouched: a link wraps the matched phrase as is.
 * `emphasis` phrases are set in bold where the document bolds them (a
 * page's keyword), again without changing a word.
 */
export function Linked({
  text,
  rules = [],
  tone = "light",
  emphasis = [],
}: {
  text: string;
  rules?: readonly LinkRule[];
  tone?: Tone;
  emphasis?: readonly string[];
}) {
  const out: ReactNode[] = [];
  let rest = text;
  let key = 0;
  const all: LinkRule[] = [...rules, ...emphasis.map((match) => ({ match, href: "" }))];
  while (rest) {
    let best: { at: number; rule: LinkRule } | null = null;
    for (const rule of all) {
      const at = rest.indexOf(rule.match);
      if (at >= 0 && (!best || at < best.at)) best = { at, rule };
    }
    if (!best) {
      out.push(rest);
      break;
    }
    if (best.at > 0) out.push(rest.slice(0, best.at));
    const { match, href } = best.rule;
    if (!href) {
      out.push(
        <strong key={key++} className={emphasisClass[tone]}>
          {match}
        </strong>,
      );
      rest = rest.slice(best.at + match.length);
      continue;
    }
    // Never break a phone number across lines.
    const cls = href.startsWith("tel:") ? `${linkClass[tone]} whitespace-nowrap` : linkClass[tone];
    out.push(
      href.startsWith("/") ? (
        <Link key={key++} href={href} className={cls}>
          {match}
        </Link>
      ) : (
        <a key={key++} href={href} className={cls}>
          {match}
        </a>
      ),
    );
    rest = rest.slice(best.at + match.length);
  }
  return <>{out}</>;
}

/**
 * "Label: rest of the sentence" with the label set in bold and its colon in
 * the brand red. Joined back together the text is the original string.
 */
export function Labelled({
  text,
  labelClassName = "",
  rules,
  tone = "light",
}: {
  text: string;
  labelClassName?: string;
  rules?: readonly LinkRule[];
  tone?: Tone;
}) {
  const { label, rest } = splitLabel(text);
  if (!label) return <Linked text={text} rules={rules} tone={tone} />;
  return (
    <>
      <strong className={labelClassName}>
        {label}
        <span className="text-sacred">:</span>
      </strong>
      <Linked text={rest} rules={rules} tone={tone} />
    </>
  );
}

/** Small arrow used on links and buttons. */
export function Arrow({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden
      className={className}
    >
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}
