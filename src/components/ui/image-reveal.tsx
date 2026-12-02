"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  alt: string;
  /** Rendered width hints for the responsive srcset. */
  sizes: string;
  /** Sizing for the frame (aspect ratio / height). */
  className?: string;
  /** Cover-crop focal point, as CSS `object-position`. */
  objectPosition?: string;
};

/** Longest we hold the reveal for a slow image once the frame is in view. */
const LOAD_GRACE_MS = 2500;

/**
 * A single photograph that swipes in from the left when it scrolls into view.
 *
 * The frame is clipped to nothing and opens left to right behind a curved,
 * rounded leading edge (a growing ellipse anchored on the left edge), ending
 * fully open on the site's square corners. The photo inside settles from a
 * slight zoom and offset at the same time, so it reads as one sweep rather
 * than a wipe over a static image. Plays once.
 *
 * The hidden start state lives in CSS behind `(scripting: enabled)` and
 * `(prefers-reduced-motion: no-preference)`, the same gating as
 * `[data-reveal]` in globals.css. With JavaScript off, or reduced motion on,
 * the photo is simply there. Nothing is set inline, so the server and client
 * markup agree.
 *
 * It waits for the photo to load as well as for the frame to be in view,
 * so it never sweeps open an empty box. A slow image gets LOAD_GRACE_MS,
 * then the reveal plays anyway.
 */
export default function ImageReveal({
  src,
  alt,
  sizes,
  className,
  objectPosition = "50% 50%",
}: Props) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const img = imgRef.current;

    let inView = false;
    // May already be decoded before hydration, when React's onLoad can't fire.
    let loaded = !img || (img.complete && img.naturalWidth > 0);
    let grace = 0;
    let io: IntersectionObserver | null = null;

    const onLoad = () => {
      loaded = true;
      maybePlay();
    };

    const stop = () => {
      io?.disconnect();
      img?.removeEventListener("load", onLoad);
      img?.removeEventListener("error", onLoad);
      if (grace) window.clearTimeout(grace);
      grace = 0;
    };

    const maybePlay = () => {
      if (!inView || !loaded) return;
      stop();
      setShown(true);
    };

    if (typeof IntersectionObserver === "undefined") {
      // No observer: just show it. Scheduled so it stays an ordinary update.
      grace = window.setTimeout(() => setShown(true), 0);
      return stop;
    }

    img?.addEventListener("load", onLoad);
    img?.addEventListener("error", onLoad);

    io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        inView = true;
        io?.disconnect();
        if (!loaded) {
          grace = window.setTimeout(() => {
            loaded = true;
            maybePlay();
          }, LOAD_GRACE_MS);
        }
        maybePlay();
      },
      // Start once a fifth of it is clear of the bottom edge, so the sweep
      // happens where the reader is looking.
      { rootMargin: "0px 0px -8% 0px", threshold: 0.2 },
    );
    io.observe(frame);

    return stop;
  }, []);

  return (
    /* The observed box is this unclipped wrapper, not the clipped frame:
       Chrome's IntersectionObserver honours the target's own clip-path, so a
       frame clipped to zero width never reports as intersecting. */
    <div
      ref={frameRef}
      className={["relative w-full", className].filter(Boolean).join(" ")}
    >
      <div
        data-shown={shown ? "" : undefined}
        className="image-reveal absolute inset-0 overflow-hidden bg-ink-700"
      >
        <Image
          ref={imgRef}
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="image-reveal-media object-cover"
          style={{ objectPosition }}
        />
      </div>

      <style>{`
        /* Open: an ellipse anchored at the middle of the left edge, large
           enough that even the far corners sit inside it, (1/1.2)^2 +
           (0.5/1.1)^2 = 0.9 < 1, so nothing is clipped. */
        .image-reveal {
          clip-path: ellipse(120% 110% at 0% 50%);
          transition: clip-path 1.45s cubic-bezier(0.65, 0, 0.25, 1);
        }
        .image-reveal .image-reveal-media {
          transition: transform 1.9s cubic-bezier(0.22, 1, 0.36, 1);
        }
        @media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
          /* Closed: zero width at the left edge but already taller than the
             frame, so as it grows it sweeps across full-height with a curved
             leading edge, and only clears the right-hand corners in the last
             few percent of the move. */
          .image-reveal:not([data-shown]) {
            clip-path: ellipse(0% 60% at 0% 50%);
          }
          /* 16% larger leaves 8% spare on each side, so the 5% shift never
             uncovers an edge. */
          .image-reveal:not([data-shown]) .image-reveal-media {
            transform: translate3d(-5%, 0, 0) scale(1.16);
          }
        }
      `}</style>
    </div>
  );
}
