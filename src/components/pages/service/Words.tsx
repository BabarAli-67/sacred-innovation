import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type { LinkRule } from "@/lib/page-copy";

type Segment = { text: string; href?: string; strong?: boolean };

/** Splits a sentence at its linked and emphasised phrases (same matching as <Linked>). */
function segments(text: string, rules: readonly LinkRule[], emphasis: readonly string[]): Segment[] {
  const all: LinkRule[] = [...rules, ...emphasis.map((match) => ({ match, href: "" }))];
  const out: Segment[] = [];
  let rest = text;
  while (rest) {
    let best: { at: number; rule: LinkRule } | null = null;
    for (const rule of all) {
      const at = rest.indexOf(rule.match);
      if (at >= 0 && (!best || at < best.at)) best = { at, rule };
    }
    if (!best) {
      out.push({ text: rest });
      break;
    }
    if (best.at > 0) out.push({ text: rest.slice(0, best.at) });
    const { match, href } = best.rule;
    out.push(href ? { text: match, href } : { text: match, strong: true });
    rest = rest.slice(best.at + match.length);
  }
  return out;
}

/** Each word in its own [data-w] span; the spaces stay plain text between them. */
function words(text: string, key: string): ReactNode[] {
  return text.split(/(\s+)/).map((part, i) =>
    !part ? null : /^\s+$/.test(part) ? part : (
      <span key={`${key}-${i}`} data-w>
        {part}
      </span>
    ),
  );
}

/**
 * A sentence broken into word spans for <ScrollStatement>, with the page's
 * links and emphasised phrases kept. Joined back up, the text is the string
 * passed in.
 */
export default function Words({
  text,
  rules = [],
  emphasis = [],
}: {
  text: string;
  rules?: readonly LinkRule[];
  emphasis?: readonly string[];
}) {
  return (
    <>
      {segments(text, rules, emphasis).map((s, i) => {
        const key = `s${i}`;
        if (s.href) {
          const cls =
            "underline decoration-sacred decoration-[0.06em] underline-offset-[0.18em] transition-colors duration-200 hover:text-ember";
          return s.href.startsWith("/") ? (
            <Link key={key} href={s.href} className={cls}>
              {words(s.text, key)}
            </Link>
          ) : (
            <a key={key} href={s.href} className={cls}>
              {words(s.text, key)}
            </a>
          );
        }
        if (s.strong) {
          return (
            <strong key={key} className="font-normal text-sacred">
              {words(s.text, key)}
            </strong>
          );
        }
        return <Fragment key={key}>{words(s.text, key)}</Fragment>;
      })}
    </>
  );
}
