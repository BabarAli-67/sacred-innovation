"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { brand, contact, estimatePath, guidePages, heroEntry, nav, servicePages } from "@/lib/brand";

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.58 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1Z" />
    </svg>
  );
}

function Chevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
      aria-hidden
      className={className}
    >
      <path d="M6 9.5l6 6 6-6" />
    </svg>
  );
}

const SERVICES = "/services";
const pad = (i: number) => String(i + 1).padStart(2, "0");
/** Everything the Services menu lists: the service pages, then the guide pages. */
const menuPages = [...servicePages, ...guidePages];

/**
 * The site-wide navigation bar, rendered once by the root layout so every
 * route gets the same bar: logo, links, phone button, estimate button and,
 * below lg, the menu button that opens the same links as a panel.
 *
 * The three links sit in the bar from lg (1024px), the width at which both
 * buttons fit beside them; below that they live in the menu panel, and the
 * phone button (from sm) stays in the bar.
 *
 * Services also opens the service detail pages and, after a rule, the
 * guide pages: a dropdown beside the link on desktop (pointer, click or
 * keyboard), and a sub-list under it in the menu panel.
 */
export default function Navbar() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  // Desktop services dropdown.
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeTimer = useRef(0);
  // Mobile services sub-list: open by default on a service page, until toggled.
  const [subList, setSubList] = useState<boolean | null>(null);

  // Transparent for the whole hero sequence; solid only once the hero has
  // scrolled completely out from under the bar, i.e. the next section is
  // what sits beneath it. Measured from the hero's own rect, so it holds at
  // any hero height (340vh / 400vh) and after a resize. Re-measured on every
  // route change, since the bar stays mounted between pages.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const hero = document.getElementById("hero");
      if (!hero) {
        // No hero on this page: keep the previous behaviour.
        setSolid(window.scrollY > window.innerHeight * 0.75);
        return;
      }
      const bar = headerRef.current?.offsetHeight ?? 72;
      setSolid(hero.getBoundingClientRect().bottom <= bar);
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [pathname]);

  /** A link is current on its own page (and any page below it). */
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const onServicePage = menuPages.some((p) => p.href === pathname);
  /** Services reads as the current section on /services and on every page its menu lists. */
  const inSection = (href: string) => isCurrent(href) || (href === SERVICES && onServicePage);
  /** aria-current only on the page itself. */
  const isPage = (href: string) => (href === SERVICES ? pathname === SERVICES : isCurrent(href));
  const subListOpen = subList ?? onServicePage;

  const openMenu = () => {
    window.clearTimeout(closeTimer.current);
    setMenu(true);
  };
  const closeMenuSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMenu(false), 140);
  };

  // Desktop dropdown: close on Escape (focus back to its button) or on a
  // press anywhere outside it.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      menuButtonRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [menu]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // Mobile panel: lock the page, close on Escape, move focus in.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      ref={headerRef}
      className={[
        "fixed inset-x-0 top-0 z-60 transition-colors duration-500",
        solid
          ? "border-b border-white/10 bg-ink/85 backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      ].join(" ")}
    >
      {/* Readability shade for the transparent bar. It belongs to the bar,
          not the hero: the bar now stays transparent until the hero has
          fully scrolled away, and in that last stretch it sits over the
          middle of the final frame, well below any shade fixed to the
          hero. Near full strength across the 72px bar, eased out by 160px,
          and faded away once the bar turns solid. */}
      <div
        aria-hidden
        className={[
          "pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-[linear-gradient(to_bottom,rgb(11_11_11/0.62)_0%,rgb(11_11_11/0.56)_35%,rgb(11_11_11/0.32)_60%,rgb(11_11_11/0.12)_80%,transparent_100%)] transition-opacity duration-500",
          solid ? "opacity-0" : "opacity-100",
        ].join(" ")}
      />

      <a
        href="#story"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-10 focus:bg-paper focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:text-ink"
      >
        Skip to content
      </a>

      <div className="mx-auto flex h-18 max-w-[90rem] items-center justify-between gap-6 px-6 sm:px-10 lg:px-14">
        {/* A plain link on purpose, like every other link in this bar: from
            another page it loads the home page fresh, so the hero's pinned
            scroll sequence starts from the top as on a first visit. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/#hero"
          aria-label={`${brand.name} home`}
          className="flex shrink-0 items-center gap-3"
        >
          <Image
            src="/logo.png"
            alt=""
            width={619}
            height={483}
            priority
            sizes="56px"
            className="h-9 w-auto sm:h-10"
          />
          <span className="hidden font-sans text-[0.6875rem] leading-tight tracking-[0.2em] text-white/70 uppercase sm:block">
            Innovations
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex xl:gap-9">
          {nav.map((item) => {
            const current = inSection(item.href);
            const link = (
              <a
                key={item.href}
                href={item.href}
                aria-current={isPage(item.href) ? "page" : undefined}
                className={[
                  "group relative py-2 font-sans text-sm whitespace-nowrap transition-colors duration-200 hover:text-white",
                  current || (item.href === SERVICES && menu) ? "text-white" : "text-white/75",
                ].join(" ")}
              >
                {item.label}
                <span
                  className={[
                    "absolute inset-x-0 -bottom-0.5 h-px origin-left bg-sacred transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100",
                    current || (item.href === SERVICES && menu) ? "scale-x-100" : "scale-x-0",
                  ].join(" ")}
                />
              </a>
            );
            if (item.href !== SERVICES) return link;
            return (
              <div
                key={item.href}
                ref={menuRef}
                className="relative flex items-center gap-1"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") openMenu();
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") closeMenuSoon();
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenu(false);
                }}
              >
                {link}
                <button
                  ref={menuButtonRef}
                  type="button"
                  aria-expanded={menu}
                  aria-controls="services-menu"
                  aria-label="Service pages"
                  onClick={(e) => {
                    // A mouse has already opened it by pointing, so a click
                    // keeps it open; keyboard and touch toggle it.
                    if ((e.nativeEvent as PointerEvent).pointerType === "mouse") openMenu();
                    else setMenu((v) => !v);
                  }}
                  className="inline-flex size-6 cursor-pointer items-center justify-center text-white/60 transition-colors duration-200 hover:text-white"
                >
                  <Chevron
                    className={`size-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${menu ? "rotate-180" : ""}`}
                  />
                </button>

                <div
                  id="services-menu"
                  className={[
                    "absolute top-full left-1/2 -translate-x-1/2 pt-4 transition-[opacity,translate,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                    menu ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-1.5 opacity-0",
                  ].join(" ")}
                >
                  <ul className="grid w-[33rem] grid-cols-2 gap-x-2 border border-white/10 bg-ink p-3 shadow-[0_28px_60px_-24px_rgb(0_0_0/0.7)]">
                    {menuPages.map((page, i) => {
                      const here = pathname === page.href;
                      const guide = i >= servicePages.length;
                      return (
                        <li
                          key={page.href}
                          className={guide ? `col-span-2 ${i === servicePages.length ? "mt-2 border-t border-white/10 pt-2" : ""}` : undefined}
                        >
                          <a
                            href={page.href}
                            aria-current={here ? "page" : undefined}
                            className="group/sm flex items-center gap-4 px-4 py-3.5 transition-colors duration-200 hover:bg-white/[0.05] focus-visible:bg-white/[0.05]"
                          >
                            <span aria-hidden className="w-5 shrink-0 font-sans text-[0.6875rem] tracking-[0.18em] text-sacred tabular-nums">
                              {pad(i)}
                            </span>
                            <span
                              className={`flex-1 font-sans text-sm whitespace-nowrap transition-[color,translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/sm:translate-x-0.5 group-hover/sm:text-white ${here ? "text-white" : "text-white/75"}`}
                            >
                              {page.label}
                            </span>
                            {here ? <span aria-hidden className="block size-1.5 shrink-0 bg-sacred" /> : null}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {/* Both actions live here now that the hero banner carries only the
              headline — so they stay reachable the whole way down the page.
              Below lg the label is the number alone to keep the bar short. */}
          <a
            href={contact.phoneHref}
            aria-label={heroEntry.phoneCta}
            className="hidden h-11 cursor-pointer items-center gap-2 border border-white/20 px-4 font-sans text-sm font-medium whitespace-nowrap text-white transition-colors duration-200 hover:border-sacred hover:text-white sm:inline-flex"
          >
            <PhoneIcon className="size-4 text-sacred" />
            <span className="lg:hidden">{contact.phoneDisplay}</span>
            <span className="hidden lg:inline">{heroEntry.phoneCta}</span>
          </a>

          <a
            href={estimatePath}
            className="hidden h-11 cursor-pointer items-center bg-sacred px-5 font-sans text-sm font-medium whitespace-nowrap text-white transition-colors duration-200 hover:bg-ember lg:inline-flex"
          >
            {heroEntry.primaryCta}
          </a>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-11 cursor-pointer items-center justify-center text-white lg:hidden"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
              aria-hidden
              className="size-6"
            >
              {open ? (
                <>
                  <path d="M5 5l14 14" />
                  <path d="M19 5L5 19" />
                </>
              ) : (
                <>
                  <path d="M3 7h18" />
                  <path d="M3 16h18" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Menu panel (below lg). Scrolls on its own when taller than the
          screen, since the page behind it is locked while it is open. */}
      <div
        id="mobile-nav"
        ref={panelRef}
        hidden={!open}
        className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-white/10 bg-ink lg:hidden"
      >
        <nav
          aria-label="Primary mobile"
          className="mx-auto flex max-w-[90rem] flex-col px-6 py-4 sm:px-10"
        >
          {nav.map((item) => {
            const current = isPage(item.href);
            const link = (
              <a
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={[
                  "flex flex-1 items-center justify-between gap-4 py-4 font-display text-2xl text-white",
                  item.href === SERVICES ? "" : "border-b border-white/8",
                ].join(" ")}
              >
                {item.label}
                {current ? <span aria-hidden className="block size-2 shrink-0 bg-sacred" /> : null}
              </a>
            );
            if (item.href !== SERVICES) return link;
            return (
              <div key={item.href} className="border-b border-white/8">
                <div className="flex items-center gap-3">
                  {link}
                  <button
                    type="button"
                    aria-expanded={subListOpen}
                    aria-controls="mobile-services"
                    aria-label="Service pages"
                    onClick={() => setSubList(!subListOpen)}
                    className="-mr-2.5 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center text-white/70 transition-colors duration-200 hover:text-white"
                  >
                    <Chevron
                      className={`size-5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${subListOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                </div>
                <ul id="mobile-services" hidden={!subListOpen} className="pb-4">
                  {menuPages.map((page, i) => {
                    const here = pathname === page.href;
                    return (
                      <li
                        key={page.href}
                        className={i === servicePages.length ? "mt-2 border-t border-white/10 pt-2" : undefined}
                      >
                        <a
                          href={page.href}
                          aria-current={here ? "page" : undefined}
                          onClick={() => setOpen(false)}
                          className={`flex min-h-11 items-center gap-4 py-2 font-sans text-base transition-colors duration-200 hover:text-white ${here ? "text-white" : "text-white/70"}`}
                        >
                          <span aria-hidden className="w-6 shrink-0 font-sans text-[0.6875rem] tracking-[0.18em] text-sacred tabular-nums">
                            {pad(i)}
                          </span>
                          <span className="flex-1">{page.label}</span>
                          {here ? <span aria-hidden className="block size-1.5 shrink-0 bg-sacred" /> : null}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          {/* Stacked on phones, side by side once there is room. */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <a
              href={estimatePath}
              onClick={() => setOpen(false)}
              className="inline-flex h-12 items-center justify-center bg-sacred px-5 text-center font-sans text-sm font-medium text-white transition-colors duration-200 hover:bg-ember"
            >
              {heroEntry.primaryCta}
            </a>
            <a
              href={contact.phoneHref}
              onClick={() => setOpen(false)}
              className="inline-flex h-12 items-center justify-center gap-2.5 border border-white/20 px-5 font-sans text-sm font-medium text-white transition-colors duration-200 hover:border-sacred"
            >
              <PhoneIcon className="size-4 text-sacred" />
              {heroEntry.phoneCta}
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
