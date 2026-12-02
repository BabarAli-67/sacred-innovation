import Image from "next/image";
import SectionHeading from "./SectionHeading";
import ImageReveal from "@/components/ui/image-reveal";
import seo from "@/content/seo.json";

/** One photograph per point, matched to it by subject. See
 *  public/images/CREDITS.md — these are placeholders for Sacred's own work. */
const pointPhotos = [
  { src: "/images/why/planning.jpg", alt: "Drawing up plans and measurements before work begins." },
  { src: "/images/why/care.jpg", alt: "A clean, prepared room with floors protected and the work area clear." },
  { src: "/images/why/completed.jpg", alt: "A completed living space with fitted joinery and finished walls." },
];

export default function WhySacredSection() {
  const { why } = seo;

  return (
    <section
      id="why"
      aria-labelledby="why-heading"
      className="scroll-mt-20 bg-paper text-ink"
    >
      <div className="mx-auto max-w-[90rem] px-6 py-24 sm:px-10 lg:px-14 lg:py-36">
        <SectionHeading
          index="02"
          label="Why Sacred"
          id="why-heading"
          heading={why.heading}
          intro={why.intro}
        />

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-16">
          {/* Numbered reasons */}
          <ol className="lg:col-span-7">
            {why.items.map((item, i) => (
              <li
                key={item.title}
                data-reveal
                className="group grid grid-cols-[auto_1fr] gap-x-5 border-t border-ink/12 py-8 last:border-b sm:gap-x-8 sm:py-10 lg:py-14"
              >
                <span
                  aria-hidden
                  className="font-sans text-xs tracking-[0.2em] tabular-nums text-sacred"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="grid gap-5 sm:grid-cols-[1fr_11rem] sm:items-start sm:gap-7">
                  <div>
                    <h3 className="font-display text-[clamp(1.375rem,2.4vw,2rem)] leading-tight transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5">
                      {item.title}
                    </h3>
                    <p className="mt-4 max-w-[40rem] font-sans text-base leading-relaxed text-pretty text-ink/70">
                      {item.body}
                    </p>
                  </div>

                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-ink sm:aspect-[4/3]">
                    <Image
                      src={pointPhotos[i].src}
                      alt={pointPhotos[i].alt}
                      fill
                      loading="lazy"
                      sizes="(max-width: 640px) 100vw, 11rem"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                  </div>
                </div>
              </li>
            ))}
          </ol>

          {/*
            One finished custom home, swiped in from the left as it scrolls
            into view.

            The column stays in normal flow and is as tall as the three points
            beside it; the photo is sticky inside it, so it holds on screen
            while the reader works down the list instead of leaving a white
            void below a short image. Its height is capped so `sticky` still
            has real travel. Stock placeholder (public/images/CREDITS.md):
            nothing here presents it as a Sacred Innovations project.
          */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <ImageReveal
                src="/images/why/luxury-home.jpg"
                alt="A finished modern custom home at dusk: dark timber cladding and white render, warm light through tall glazing, a covered deck, a large gum tree and a lawn."
                /* The width the 3:2 photo is drawn at once cover-cropped,
                   not the frame's width: at lg the frame is up to 34rem tall,
                   so the photo spans 816px; on phones the 4:5 frame makes it
                   1.875× the content width; at sm the frame is 3:2 itself. */
                sizes="(min-width: 1024px) 816px, (min-width: 640px) calc(100vw - 5rem), calc(187.5vw - 5.625rem)"
                /* Keeps the house and the tree in frame in the tall crops. */
                objectPosition="55% 50%"
                className="aspect-[4/5] sm:aspect-[3/2] lg:aspect-auto lg:h-[min(62vh,34rem)]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
