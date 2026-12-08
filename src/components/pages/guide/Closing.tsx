import { splitLabel } from "@/lib/page-copy";
import { contact } from "@/lib/brand";
import Link from "next/link";
import InView from "../InView";
import { Arrow, SHELL } from "../primitives";
import type { ClosingBlock } from "./content";
import ExpandPanel from "./ExpandPanel";
import { d, Heading, Marker, Rich, type Copy } from "./parts";

/**
 * The closing band: an inset dark panel that opens out to full width as it
 * rises, the document's last words inside it, in its order. The sign-off
 * is set large; the "Call …:" and "Request an estimate:" lines after it
 * become two big links.
 */
export default function Closing({
  heading,
  blocks,
  id,
  index,
  total,
  copy,
}: {
  heading: string;
  blocks: readonly ClosingBlock[];
  id: string;
  index: number;
  total: number;
  copy: Copy;
}) {
  const paragraphs = blocks.filter((b): b is { p: string } => "p" in b);
  const signoff = blocks.find((b): b is { signoff: string } => "signoff" in b);
  const contacts = blocks.filter((b): b is { contact: string } => "contact" in b);
  const [first, ...rest] = paragraphs;

  return (
    <section id={id} aria-labelledby={`${id}-heading`} data-chapter className="relative isolate scroll-mt-20 bg-paper">
      <ExpandPanel className="relative isolate overflow-hidden bg-ink text-white">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_34rem_at_85%_0%,rgb(227_50_43/0.2),transparent_68%)]" />
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className={`${SHELL} grid h-full grid-cols-4 lg:grid-cols-12`}>
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className={`border-l border-white/[0.045] ${i >= 4 ? "hidden lg:block" : ""} ${i === 11 ? "border-r" : ""}`} />
            ))}
          </div>
        </div>

        <div className={`${SHELL} py-28 lg:py-40`}>
          <Marker index={index} total={total} bg="ink" />
          <div className="mt-8 grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <Heading id={`${id}-heading`} text={heading} bg="ink" size="text-[clamp(2.25rem,5vw,4.25rem)]" />
            </div>

            <div className="lg:col-span-5 lg:pt-2">
              {first ? (
                <InView>
                  <p className="gd-curtain font-sans text-lg leading-relaxed text-pretty text-white sm:text-xl" style={d(250)}>
                    <Rich text={first.p} copy={copy} tone="dark" />
                  </p>
                </InView>
              ) : null}
              {rest.map((b, i) => (
                <InView key={i} className="mt-6">
                  <p className="gd-curtain font-sans text-base leading-relaxed text-pretty text-white/70 sm:text-lg" style={d(250 + (i + 1) * 110)}>
                    <Rich text={b.p} copy={copy} tone="dark" />
                  </p>
                </InView>
              ))}
            </div>
          </div>

          {signoff ? (
            <InView className="mt-16 lg:mt-24">
              <p className="gd-wipe font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-none text-white" style={d(150)}>
                {signoff.signoff}
              </p>
            </InView>
          ) : null}

          {contacts.length ? (
            <InView as="ul" className={`grid border-t border-white/12 lg:grid-cols-2 ${signoff ? "mt-12 lg:mt-16" : "mt-16 lg:mt-24"}`}>
              {contacts.map((c, i) => {
                const { label, rest: value } = splitLabel(c.contact);
                const phone = value.includes(contact.phoneDisplay);
                const inner = (
                  <>
                    <span className="block font-sans text-[0.6875rem] tracking-[0.22em] text-white/50 uppercase">
                      {label}
                      <span className="text-sacred">:</span>
                    </span>{" "}
                    <span className="mt-3 flex items-center justify-between gap-6">
                      <span className={`font-display leading-tight [overflow-wrap:anywhere] text-white transition-colors duration-300 group-hover:text-sacred ${phone ? "text-[clamp(1.75rem,3vw,2.75rem)]" : "text-[clamp(1.125rem,1.8vw,1.5rem)]"}`}>
                        {value.trim()}
                      </span>
                      <Arrow className="size-6 shrink-0 text-sacred transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1.5" />
                    </span>
                  </>
                );
                const cls = "group block py-8 outline-none focus-visible:ring-2 focus-visible:ring-sacred focus-visible:ring-offset-4 focus-visible:ring-offset-ink";
                return (
                  <li key={c.contact} className={`gd-slide border-b border-white/12 lg:border-b-0 ${i ? "lg:border-l lg:pl-12" : "lg:pr-12"}`} style={d(i * 140)}>
                    {phone ? (
                      <a href={contact.phoneHref} className={cls}>
                        {inner}
                      </a>
                    ) : (
                      <Link href={copy._links.find((r) => value.includes(r.match))?.href ?? "/contact#estimate"} className={cls}>
                        {inner}
                      </Link>
                    )}
                  </li>
                );
              })}
            </InView>
          ) : null}
        </div>
      </ExpandPanel>
    </section>
  );
}
