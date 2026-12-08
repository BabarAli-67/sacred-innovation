import "server-only";
import guides from "@/content/guide-pages.json";
import pages from "@/content/pages.json";
import seo from "@/content/seo.json";
import services from "@/content/service-pages.json";
import { guidePages, servicePages } from "@/lib/brand";

/**
 * The website's own copy as plain text, for the voice assistant to answer
 * from. It is read from the same content files the pages render, so when
 * the site's copy changes the assistant's knowledge changes with it.
 *
 * The core pages (home, about, services, contact) go in whole. The long
 * service and guide articles go in as their headings, the first paragraph
 * of each section, every list, step and factor, and every FAQ answer in
 * full: the facts, without the repetition. Repeated lines (the service
 * area appears on most pages) are kept once.
 */

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

type Block =
  | { p: string }
  | { strong: string }
  | { cta: string }
  | { card: string }
  | { signoff: string }
  | { contact: string }
  | { intro?: string; list: string[] }
  | { intro?: string; defs: string[] }
  | { ol: { lead: string; text: string }[] }
  | { sub: string; blocks: Block[] };

type LongPage = {
  hero: { h1: string; paragraph: string };
  sections: { _kind: string; heading: string; blocks: Block[] }[];
  closing: { heading: string; blocks: Block[] };
};

const SKIP = new Set(["meta", "cta", "after", "signoff"]);
const HEADING = new Set(["heading", "h1", "h2"]);
const LIST = new Set(["items", "bullets", "details", "fields", "values", "list"]);

class Writer {
  private lines: string[] = [];
  private seen = new Set<string>();

  line(text: string) {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.lines.push(clean);
  }

  page(title: string, path: string) {
    this.lines.push("", `# ${title} (page: ${path})`);
  }

  /** A core page's content object, in its own order. */
  walk(value: Json, key = "") {
    if (typeof value === "string") {
      this.line(HEADING.has(key) ? `## ${value}` : LIST.has(key) ? `- ${value}` : value);
    } else if (Array.isArray(value)) {
      for (const item of value) this.walk(item, key);
    } else if (value && typeof value === "object") {
      if (typeof value.q === "string" && typeof value.a === "string") {
        this.line(`Q: ${value.q} A: ${value.a}`);
      } else if (typeof value.title === "string" && typeof value.body === "string") {
        this.line(`- ${value.title} ${value.body}`);
      } else {
        for (const [k, v] of Object.entries(value)) {
          if (!k.startsWith("_") && !SKIP.has(k)) this.walk(v, k);
        }
      }
    }
  }

  /** A long article's blocks; `brief` keeps only the first paragraph of each run. */
  blocks(blocks: readonly Block[], brief: boolean) {
    let paragraphs = 0;
    for (const b of blocks) {
      if ("p" in b) {
        if (!brief || paragraphs++ === 0) this.line(b.p);
      } else if ("contact" in b) {
        this.line(b.contact);
      } else if ("list" in b) {
        if (b.intro) this.line(b.intro);
        for (const item of b.list) this.line(`- ${item}`);
      } else if ("defs" in b) {
        if (b.intro) this.line(b.intro);
        for (const item of b.defs) this.line(`- ${item}`);
      } else if ("ol" in b) {
        for (const step of b.ol) this.line(`- ${step.lead} ${step.text}`);
      } else if ("sub" in b) {
        this.line(`### ${b.sub}`);
        this.blocks(b.blocks, brief);
      }
    }
  }

  article(title: string, path: string, page: LongPage) {
    this.page(title, path);
    this.line(page.hero.paragraph);
    for (const section of page.sections) {
      this.line(`## ${section.heading}`);
      this.blocks(section.blocks, section._kind !== "faq");
    }
  }

  toString() {
    return this.lines.join("\n").trim();
  }
}

let cached: string | null = null;

export function siteKnowledge(): string {
  if (cached) return cached;
  const w = new Writer();

  const core: [string, string, Json][] = [
    ["Home", "/", seo as Json],
    ["About", "/about", pages.about as Json],
    ["Services", "/services", pages.services as Json],
    ["Contact", "/contact", pages.contact as Json],
  ];
  for (const [title, path, content] of core) {
    w.page(title, path);
    w.walk(content);
  }

  const articles = services as unknown as Record<string, LongPage>;
  for (const { id, href, label } of servicePages) {
    if (articles[id]) w.article(label, href, articles[id]);
  }
  const guideArticles = guides as unknown as Record<string, LongPage>;
  for (const { id, href, label } of guidePages) {
    if (guideArticles[id]) w.article(label, href, guideArticles[id]);
  }

  cached = w.toString();
  return cached;
}
