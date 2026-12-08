/**
 * SACRED INNOVATIONS — brand content
 * Every string below is taken from, or derived directly from,
 * "Sacred Brand Foundation v1 / Leadership Review / 14 Nov 2026".
 *
 * Voice (section 05): warm, capable, specific and expressive.
 * Guardrail (section 05): no unsupported "best", "guaranteed return",
 * "zero disruption" or blanket compliance claims. No unreconciled
 * financial results (section 10).
 */

export const brand = {
  name: "Sacred Innovations",
  legalName: "Sacred Innovations LLC",
  signature: "Make your space, Sacred.",
  pillars: "Care. Craft. Character.",
  invitation: "Tell us what you want to improve.",
  founded: "March 12, 2024",
  entityFormed: "December 17, 2025",
  base: "Conroe, Texas",
  region: "North Houston",
} as const;

/** Narrative phases mapped to what the frame sequence actually shows. */
export type Phase = {
  id: string;
  /** Scroll range, 0–1, across the pinned hero. */
  range: readonly [number, number];
  eyebrow: string;
  headline: string;
  sub?: string;
};

/**
 * Hero entry copy. Supplied verbatim by the client and reproduced
 * character-for-character — do not rewrite, reflow or re-punctuate.
 * `npm run verify:copy` checks these strings against copy/hero.txt.
 */
export const heroEntry = {
  /** Scroll range, 0–1, matching the old first phase. */
  range: [0.0, 0.2] as readonly [number, number],
  headline: "The Best Home Builders Worldwide, Built Around Your Needs",
  paragraphs: [
    "Does your home need more storage, a better layout, updated finishes, or repairs that have been waiting too long? A custom home renovation should address the way you use your space. Sacred Innovations helps Conroe homeowners plan practical improvements around their priorities and budget.",
    "You do not need a finished design to get started. Share a few photos, your property ZIP code, and a short description of the work. We can discuss the next step and whether the project fits our services.",
  ],
  primaryCta: "Request a Project Estimate",
  phoneCta: "Call (936) 703-8460",
} as const;

export const contact: {
  phoneDisplay: string;
  phoneHref: string;
  phoneE164: string;
  /** Fill in to turn the estimate CTA into a real mailto. */
  email: string | null;
  /** Fill in to point the estimate CTA at a form page instead. */
  estimateFormPath: string | null;
} = {
  phoneDisplay: "(936) 703-8460",
  phoneHref: "tel:+19367038460",
  phoneE164: "+1-936-703-8460",
  email: null,
  estimateFormPath: null,
};

/** Where "Request a Project Estimate" should go, given what is configured. */
export function estimateHref(): string {
  if (contact.estimateFormPath) return contact.estimateFormPath;
  if (contact.email) {
    return `mailto:${contact.email}?subject=${encodeURIComponent("Project estimate request")}`;
  }
  return contact.phoneHref;
}

/** Narrative phases that follow the entry panel. */
export const heroPhases: readonly Phase[] = [
  {
    id: "clarity",
    range: [0.2, 0.45],
    eyebrow: "01 — Clarity before commitment",
    headline: "Settled before\nit begins.",
    sub: "Scope, exclusions, selections and decision makers defined before the work depends on them.",
  },
  {
    id: "craft",
    range: [0.45, 0.7],
    eyebrow: "02 — Craftsmanship with intention",
    headline: "Built for the way\nthe room is used.",
    sub: "Custom cabinetry, built-ins and finishes detailed around real daily use.",
  },
  {
    id: "evidence",
    range: [0.7, 0.9],
    eyebrow: "03 — Accountability through evidence",
    headline: "Every transition,\nfit and finish.",
    sub: "Reviewed before closeout, with an honest record of what is complete and what remains.",
  },
  {
    id: "signature",
    range: [0.9, 1.0],
    eyebrow: "Conroe · The Woodlands · Montgomery · Willis · Spring",
    headline: "Make your space,\nSacred.",
    sub: brand.invitation,
  },
] as const;

/**
 * The navigation bar's links, the same in the desktop bar and the mobile
 * menu on every page: the three pages. The logo links home.
 */
export const nav = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
] as const;

/**
 * The service detail pages, in menu order: the Services menu in the navbar
 * (desktop dropdown and mobile menu) lists them under Services. Each URL is
 * the one its brief asks for (lower-cased); the copy lives in
 * src/content/service-pages.json under the same id.
 */
export const servicePages = [
  { id: "home", href: "/best-home-remodeling-service-worldwide", label: "Home Remodeling" },
  { id: "kitchen", href: "/kitchen-remodeling-usa", label: "Kitchen Remodeling" },
  { id: "bathroom", href: "/bathroom-remodeling-worldwide", label: "Bathroom Remodeling" },
  { id: "tile", href: "/tile-installation-conroe-tx", label: "Tile Installation" },
  { id: "cabinet", href: "/custom-cabinetry-built-ins", label: "Cabinet Installation" },
  { id: "deck", href: "/services/decks-fences-outdoor-living", label: "Deck and Fencing" },
] as const;

export type ServicePageId = (typeof servicePages)[number]["id"];

/**
 * The guide pages, each at the URL its document asks for ("Make this slug:
 * …", lower-cased with hyphens; scripts/verify-guide-pages.mjs checks it).
 * The labels are those slugs as written. The copy lives in
 * src/content/guide-pages.json under the same id. Listed in the Services
 * menu after the service pages, and in the footer.
 */
export const guidePages = [
  { id: "restoration", href: "/best-home-restoration-service", label: "Best Home Restoration Service" },
  { id: "construction", href: "/best-construction-company-in-usa", label: "Best Construction Company in USA" },
  { id: "builder", href: "/best-home-builder-worldwide", label: "Best Home Builder Worldwide" },
] as const;

export type GuidePageId = (typeof guidePages)[number]["id"];

/**
 * The footer's Explore column: the three pages plus the home page's Process,
 * Service area and FAQ sections. Root-relative so every link works from every
 * page ("/#process" is a same-page jump when already on the home page).
 */
export const footerNav = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/#process", label: "Process" },
  { href: "/#areas", label: "Service area" },
  { href: "/#faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
] as const;

/** Where every "Request a Project Estimate" button leads: the contact page's form. */
export const estimatePath = "/contact#estimate";
