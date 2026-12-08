import type { Metadata } from "next";
import { brand, contact, estimatePath } from "@/lib/brand";

/**
 * Helpers for the /about, /services and /contact copy in
 * src/content/pages.json. None of them change a word: they only split a
 * string where the document itself marks a boundary (a "Label:" prefix, a
 * "1." list number) so the parts can be styled, and joining the parts back
 * gives the original string.
 */

/** "Phone: (936) 703-8460" → { label: "Phone", rest: " (936) 703-8460" }. */
export function splitLabel(text: string): { label: string; rest: string } {
  const at = text.indexOf(":");
  if (at < 0) return { label: "", rest: text };
  return { label: text.slice(0, at), rest: text.slice(at + 1) };
}

/** "1. Kitchen Remodeling in worldwide" → { num: "1", text: "Kitchen Remodeling in worldwide" }. */
export function splitNumber(title: string): { num: string; text: string } {
  const match = /^(\d+)\.\s+(.*)$/.exec(title);
  return match ? { num: match[1], text: match[2] } : { num: "", text: title };
}

/**
 * Anchor id for a service on /services: "1. Kitchen Remodeling in
 * worldwide" → "kitchen-remodeling". The place at the end is dropped (the
 * document has named both "Conroe, TX" and "worldwide" there), so the
 * anchors stay the same whichever it says.
 */
export function serviceSlug(title: string): string {
  return splitNumber(title)
    .text.replace(/ in (Conroe, TX|worldwide)$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Two-digit display index: 0 → "01". */
export const pad = (i: number) => String(i + 1).padStart(2, "0");

/* ------------------------------------------------------------------ */
/* Links inside the document's sentences                               */
/* ------------------------------------------------------------------ */

export type LinkRule = { match: string; href: string };

export const ESTIMATE_PATH = estimatePath;

/** The phone number wherever it appears in a sentence. */
export const PHONE_RULE: LinkRule = {
  match: contact.phoneDisplay,
  href: contact.phoneHref,
};

/* ------------------------------------------------------------------ */
/* Metadata                                                            */
/* ------------------------------------------------------------------ */

/**
 * Per-page metadata. The title is the page's H1 and the description its
 * opening copy, both verbatim. `absolute` keeps the layout's
 * "%s — Sacred Innovations" template off, since every H1 already names the
 * business. Open Graph and Twitter are replaced whole so a shared link
 * never shows the home page's title.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const images = [{ url: "/poster.jpg", width: 1280, height: 720, alt: brand.name }];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      title,
      description,
      siteName: brand.name,
      locale: "en_US",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/poster.jpg"],
    },
  };
}
