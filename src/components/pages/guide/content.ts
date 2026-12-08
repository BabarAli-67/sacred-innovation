import type { Metadata } from "next";
import raw from "@/content/guide-pages.json";
import { guidePages, type GuidePageId } from "@/lib/brand";
import { pageMetadata, PHONE_RULE, type LinkRule } from "@/lib/page-copy";
import type { PhotoKey } from "../service/content";

/*
 * The three guide pages, read from src/content/guide-pages.json. That file is
 * built from the client's PDFs and checked word for word against them by
 * scripts/verify-guide-pages.mjs; keys starting with "_" are presentation
 * (URL, photos, links, emphasis) and carry no copy.
 */

/** One run of copy, in document order. */
export type Block =
  | { p: string }
  /** A line the document sets in bold on its own. */
  | { strong: string }
  /** "Request a Project Estimate | Call (936) 703-8460": the two actions, as the document lists them. */
  | { cta: string }
  /** Bullets, with the line that introduces them ("… include:"). */
  | { intro?: string; list: string[] }
  /** A numbered list whose items open with a bold sentence. */
  | { ol: { n: string; lead: string; text: string }[] }
  /** "Label: text" paragraphs. */
  | { defs: string[] }
  /** An H3 and everything under it (a service, a step, a question). */
  | { sub: string; blocks: Block[] };

export type Sub = Extract<Block, { sub: string }>;

/** How a section is laid out (and so how it moves). */
export type GuideKind = "stack" | "index" | "why" | "steps" | "rows" | "areas" | "faq" | "track" | "prose" | "checklist";

export type GuideSection = {
  _kind: GuideKind;
  /** Photos, in order: one per service (index, track) or one for the section (prose). */
  _images?: PhotoKey[];
  heading: string;
  blocks: Block[];
};

/** A link (or, with no href, bold emphasis) applied only in strings that contain `within`. */
export type ScopedRule = { match: string; href?: string; within?: string };

export type ClosingBlock = { p: string } | { signoff: string } | { contact: string };

export type GuidePage = {
  _path: string;
  _hero: PhotoKey;
  _lead: PhotoKey;
  /** Where each service heading links to, by its exact text. */
  _hrefs: Record<string, string>;
  _links: ScopedRule[];
  _emphasis: ScopedRule[];
  /** The document's own fields: the slug it asks for, and its title and description when given. */
  meta: { slug: string; title?: string; description?: string };
  hero: { h1: string; paragraph: string };
  /** The opening copy after the hero's paragraph. */
  lead: Block[];
  sections: GuideSection[];
  closing: { heading: string; blocks: ClosingBlock[] };
};

const pages = raw as unknown as Record<GuidePageId, GuidePage>;

export function getGuidePage(id: GuidePageId): GuidePage {
  const entry = guidePages.find((p) => p.id === id);
  const page = pages[id];
  if (!entry || !page) throw new Error(`Unknown guide page "${id}".`);
  if (entry.href !== page._path) throw new Error(`Guide page "${id}": ${entry.href} is not ${page._path}.`);
  return page;
}

/**
 * Title and description as the document gives them; where it gives none,
 * the H1 and the opening paragraph, as on the other pages. The path is
 * relative: the root layout's metadataBase supplies the host.
 */
export function guideMetadata(id: GuidePageId): Metadata {
  const { meta, hero, _path } = getGuidePage(id);
  return pageMetadata({ title: meta.title ?? hero.h1, description: meta.description ?? hero.paragraph, path: _path });
}

/** Anchor id for a section, from its heading. */
export const sectionId = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** The rules for one string: the phone number everywhere, scoped rules only where they belong. */
export function rulesFor(text: string, page: Pick<GuidePage, "_links" | "_emphasis">) {
  const applies = (r: ScopedRule) => !r.within || text.includes(r.within);
  const rules: LinkRule[] = [
    PHONE_RULE,
    ...page._links.filter((r) => r.href && applies(r)).map((r) => ({ match: r.match, href: r.href as string })),
  ];
  const emphasis = page._emphasis.filter(applies).map((r) => r.match);
  return { rules, emphasis };
}

/**
 * "1. Kitchen…" / "Step 1: Share Your Project" → the numbering and the rest,
 * so the number can be styled. Joined with a space they are the original.
 */
export function splitLead(title: string): { prefix: string; text: string } {
  const m = /^(Step \d+:|\d+\.)\s+(.*)$/.exec(title);
  return m ? { prefix: m[1], text: m[2] } : { prefix: "", text: title };
}

/** "Request a Project Estimate | Call (936) 703-8460" → its two actions. */
export function splitCta(text: string): [string, string] {
  const [a, b = ""] = text.split(" | ");
  return [a.trim(), b.trim()];
}

/** The sub-headed groups of a section, and the copy before and after them. */
export function partition(blocks: readonly Block[]) {
  const first = blocks.findIndex((b) => "sub" in b);
  if (first < 0) return { before: [...blocks], subs: [] as Sub[], after: [] as Block[] };
  let last = first;
  blocks.forEach((b, i) => {
    if ("sub" in b) last = i;
  });
  return {
    before: blocks.slice(0, first),
    subs: blocks.slice(first, last + 1).filter((b): b is Sub => "sub" in b),
    after: blocks.slice(last + 1),
  };
}
