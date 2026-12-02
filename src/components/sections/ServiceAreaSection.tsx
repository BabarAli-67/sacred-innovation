import GlyphPortal from "@/components/ui/glyph-portal";
import { contact, heroEntry } from "@/lib/brand";

/**
 * Client-supplied copy (2026-12-03), replacing the SEO PDF's local heading,
 * body and city list. It is set here rather than in seo.json on purpose:
 * seo.json mirrors the PDF and `npm run verify:seo` checks every string in it
 * against that source, so it keeps the original. The page's structured data
 * (app/page.tsx) still lists those cities as `areaServed`.
 */
const AREA_HEADING = "Serving Worldwide";
const AREA_BODY = "We are the best worldwide, known for our quality work.";

/**
 * Glyph Portal: the reader scrolls through the words SACRED INNOVATIONS and
 * comes out inside a finished kitchen, where the service area copy sits.
 *
 * A heavy grotesque is deliberate — the portal camera flies through a counter
 * in the letterform, so it needs thick strokes. DM Serif Display is far too
 * fine to pass through, so the display face stays on the copy and the portal
 * uses the component's own stack. The portal stacks the phrase one word per
 * line wherever that sets it clearly larger, which is every ordinary screen
 * from phones to 1920×1080; only windows wider than about 3.3:1 get one line.
 *
 * It is not lazily mounted: its height is a multiple of the viewport, so
 * deferring it would reserve the wrong space and shift the page. It is small
 * and pauses its own work off-screen through an IntersectionObserver.
 */
export default function ServiceAreaSection() {
  return (
    <section
      id="areas"
      aria-labelledby="areas-heading"
      className="scroll-mt-20 bg-ink"
    >
      <GlyphPortal
        word="SACRED INNOVATIONS"
        scrollLength={1.8}
        fontWeight={900}
        enterLabel="Enter the service area"
        style={{
          "--gp-paper": "#0b0b0b",
          "--gp-ink": "rgba(255,255,255,0.72)",
          "--gp-field": "#0b0b0b",
          "--gp-foreground": "#ffffff",
        }}
        background={
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: "scale(var(--gp-field-scale,1))",
            }}
          >
            {/* The kitchen supplied at public/service-area-kitchen.webp,
                centred on the island and pendants. */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: "url('/service-area-kitchen.webp')",
                backgroundSize: "cover",
                backgroundPosition: "50% 50%",
              }}
            />
            {/* Reading shade for the copy. The room is bright, so white text
                needs it, but the letterforms should show the kitchen at full
                brightness: it fades in with the copy (--gp-reveal runs 0 → 1
                as the camera comes through). Only while the portal animates:
                when it is static (reduced motion, a stalled browser) the copy
                sits below it on its own black field, so no shade. Heavier on
                the left at lg, where the copy sits, and still at least 0.64 to
                60% across, where the paragraph ends at 1024px; even below lg,
                where the copy spans the width. */}
            <div
              className="absolute inset-0 opacity-0 [[data-gp-motion=on]_&]:opacity-[var(--gp-reveal,1)] bg-[linear-gradient(to_bottom,rgb(11_11_11/0.66),rgb(11_11_11/0.76))] lg:bg-[linear-gradient(90deg,rgb(11_11_11/0.84)_0%,rgb(11_11_11/0.76)_45%,rgb(11_11_11/0.64)_60%,rgb(11_11_11/0.34)_85%,rgb(11_11_11/0.24)_100%)]"
            />
          </div>
        }
        front={
          <div className="pointer-events-none absolute inset-x-0 top-[clamp(5rem,12vh,9rem)] px-6 text-center">
            <p className="font-sans text-[0.6875rem] tracking-[0.26em] text-white/55 uppercase">
              <span className="mr-3 inline-block h-[0.4rem] w-[0.4rem] translate-y-[-0.1rem] bg-sacred" />
              05 — Service area
            </p>
          </div>
        }
      >
        <div className="mx-auto w-full max-w-7xl">
          <h2
            id="areas-heading"
            className="font-display text-[clamp(1.875rem,4.2vw,3.25rem)] leading-[1.06] text-balance text-white"
          >
            {AREA_HEADING}
          </h2>

          <p className="mt-7 max-w-[52rem] font-sans text-base leading-relaxed text-pretty text-white/75 sm:text-lg">
            {AREA_BODY}
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="#contact"
              className="inline-flex h-12 cursor-pointer items-center bg-sacred px-6 font-sans text-sm font-medium text-white transition-colors duration-200 hover:bg-ember"
            >
              {heroEntry.primaryCta}
            </a>
            <a
              href={contact.phoneHref}
              className="inline-flex h-12 cursor-pointer items-center gap-2.5 border border-white/25 px-6 font-sans text-sm font-medium text-white transition-colors duration-200 hover:border-white/60"
            >
              {heroEntry.phoneCta}
            </a>
          </div>
        </div>
      </GlyphPortal>
    </section>
  );
}
