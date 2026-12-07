import type { Metadata } from "next";
import raw from "@/content/service-pages.json";
import { servicePages, type ServicePageId } from "@/lib/brand";
import { pageMetadata, splitNumber, type LinkRule } from "@/lib/page-copy";
import type { photos } from "../photos";

/*
 * The six service detail pages, read from src/content/service-pages.json.
 * That file is built from the client's PDFs and checked word for word against
 * them by scripts/verify-service-pages.mjs; keys starting with "_" are
 * presentation (photo, links, emphasis) and carry no copy.
 */

export type PhotoKey = keyof typeof photos;

/** One run of copy inside a section, in document order. */
export type Block =
  | { p: string }
  /** A line the document sets in bold on its own (a call to action). */
  | { strong: string }
  /** Bullets, with the line that introduces them ("… include:"). */
  | { intro?: string; list: string[] }
  /** "Label: text" items (cost factors, reasons, tile types). */
  | { intro?: string; defs: string[] }
  /** An H3 and everything under it (a sub-service, a step, a question). */
  | { sub: string; blocks: Block[] };

export type SectionKind = "prose" | "why" | "factors" | "steps" | "areas" | "faq";

export type Section = {
  _kind: SectionKind;
  /** Photo beside the heading (prose sections). */
  _image?: PhotoKey;
  /** One photo per reason (why sections). */
  _images?: PhotoKey[];
  heading: string;
  blocks: Block[];
};

export type ClosingBlock = { p: string } | { strong: string } | { card: string } | { contact: string } | { signoff: string };

export type ServicePage = {
  _hero: PhotoKey;
  /** Section 02's collage: the main photo, then the smaller inset. */
  _intro: [PhotoKey, PhotoKey];
  _breaks: string[];
  _emphasis: string[];
  _links: LinkRule[];
  _notes: string[];
  meta: { title: string; description: string; keywords?: string[]; slug?: string; url?: string };
  hero: { h1: string; paragraph: string };
  /** The opening copy after the hero's first paragraph. */
  intro: Block[];
  sections: Section[];
  closing: { heading: string; blocks: ClosingBlock[] };
};

const pages = raw as unknown as Record<ServicePageId, ServicePage>;

export function getServicePage(id: ServicePageId) {
  const entry = servicePages.find((p) => p.id === id);
  if (!entry) throw new Error(`Unknown service page "${id}".`);
  return { ...pages[id], href: entry.href };
}

/** Title, description and keywords exactly as each brief gives them. */
export function serviceMetadata(id: ServicePageId): Metadata {
  const { meta, href } = getServicePage(id);
  return {
    ...pageMetadata({ title: meta.title, description: meta.description, path: href }),
    ...(meta.keywords?.length ? { keywords: meta.keywords } : {}),
  };
}

/** Anchor id for a section, from its heading. */
export const sectionId = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * "1. Tell Us About Your Kitchen" / "Step 1: Discuss Your Bathroom Goals" →
 * the numbering and the rest, so the number can be styled. Joined with a
 * space they are the original string.
 */
export function splitStep(title: string): { prefix: string; text: string } {
  const step = /^(Step \d+:)\s+(.*)$/.exec(title);
  if (step) return { prefix: step[1], text: step[2] };
  const { num, text } = splitNumber(title);
  return num ? { prefix: `${num}.`, text } : { prefix: "", text: title };
}

/** FAQPage structured data for a page's questions. */
export function faqJsonLd(section: Section | undefined) {
  if (!section) return null;
  const items = section.blocks.filter((b): b is Extract<Block, { sub: string }> => "sub" in b);
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: splitStep(item.sub).text,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.blocks
          .map((b) => ("p" in b ? b.p : ""))
          .filter(Boolean)
          .join(" "),
      },
    })),
  };
}
