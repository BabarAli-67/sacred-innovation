"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Runs a GSAP setup on a root element while reduced motion is off (and
 * `query`, if given, matches), and reverts everything it made when the
 * component unmounts or the media query stops matching. Pass a setup defined
 * at module scope so it is the same function on every render.
 */
export function useMotion(
  ref: RefObject<HTMLElement | null>,
  setup: (root: HTMLElement) => void | (() => void),
  query = "",
) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia(root);
    mm.add(`(prefers-reduced-motion: no-preference)${query ? ` and ${query}` : ""}`, () => setup(root));
    return () => mm.revert();
  }, [ref, setup, query]);
}
