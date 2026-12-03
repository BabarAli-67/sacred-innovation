"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Arrow } from "./primitives";

/** The event ContactServiceGrid sends to tick a service here. */
export const PICK_SERVICE_EVENT = "estimate:service";

type Key = "name" | "phone" | "email" | "zip" | "services" | "description" | "timeline" | "photos";
const ORDER: Key[] = ["name", "phone", "email", "zip", "services", "description", "timeline", "photos"];

type Values = {
  name: string;
  phone: string;
  email: string;
  zip: string;
  services: string[];
  description: string;
  timeline: string;
  photos: boolean;
};

const EMPTY: Values = {
  name: "",
  phone: "",
  email: "",
  zip: "",
  services: [],
  description: "",
  timeline: "",
  photos: false,
};

/* Validation messages: the only words on the page not from the document,
   with the submitted-state buttons below. Kept short and specific. */
function validate(v: Values): Partial<Record<Key, string>> {
  const e: Partial<Record<Key, string>> = {};
  if (!v.name.trim()) e.name = "Please enter your name.";
  if (v.phone.replace(/\D/g, "").length < 10) e.phone = "Please enter a 10-digit phone number.";
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = "Please check this email address.";
  if (!/^\d{5}$/.test(v.zip.trim())) e.zip = "Please enter a 5-digit ZIP code.";
  if (!v.services.length) e.services = "Please choose at least one service.";
  if (!v.description.trim()) e.description = "Please describe the project in a few words.";
  return e;
}

type Props = {
  /** The document's eight "please provide" items, used as the field labels. */
  fields: readonly string[];
  /** The services named on the contact page, offered as choices. */
  services: readonly string[];
  submitLabel: string;
  phoneHref: string;
  phoneLabel: string;
  /** Sentence shown once the details are ready to send. */
  readyNote: string;
  /** If set, submitting opens an email to this address. */
  email: string | null;
};

/**
 * Estimate request form. The fields are the eight items the document asks
 * for, labelled with its own words.
 *
 *  - Errors show when a field is left, not while typing, in a slot that is
 *    reserved below every field so the form never jumps.
 *  - Submitting with errors moves focus to the first one.
 *  - The site has no form endpoint yet, so a complete request becomes a
 *    message: an email if `email` is configured, a text on a phone, and on a
 *    desktop a summary to copy alongside the call button.
 */
export default function EstimateForm({ fields, services, submitLabel, phoneHref, phoneLabel, readyNote, email }: Props) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement | null>(null);
  const [values, setValues] = useState<Values>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Service cards elsewhere on the page can tick a service here.
  useEffect(() => {
    const onPick = (e: Event) => {
      const title = (e as CustomEvent<string>).detail;
      if (!services.includes(title)) return;
      setValues((v) => (v.services.includes(title) ? v : { ...v, services: [...v.services, title] }));
      setTouched((t) => ({ ...t, services: true }));
    };
    window.addEventListener(PICK_SERVICE_EVENT, onPick);
    return () => window.removeEventListener(PICK_SERVICE_EVENT, onPick);
  }, [services]);

  const errors = validate(values);
  const show = (k: Key) => (submitted || touched[k] ? errors[k] : undefined);
  const id = (k: Key) => `${uid}-${k}`;
  const set = <K extends Key>(k: K, value: Values[K]) => {
    setValues((v) => ({ ...v, [k]: value }));
    setSummary(null);
  };
  const blur = (k: Key) => setTouched((t) => ({ ...t, [k]: true }));

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);
    const first = ORDER.find((k) => errors[k]);
    if (first) {
      formRef.current
        ?.querySelector<HTMLElement>(`[data-field="${first}"] input, [data-field="${first}"] textarea`)
        ?.focus();
      return;
    }
    const text = [
      `${fields[0]}: ${values.name.trim()}`,
      `${fields[1]}: ${values.phone.trim()}`,
      `${fields[2]}: ${values.email.trim() || "—"}`,
      `${fields[3]}: ${values.zip.trim()}`,
      `${fields[4]}: ${values.services.join(", ")}`,
      `${fields[5]}: ${values.description.trim()}`,
      `${fields[6]}: ${values.timeline.trim() || "—"}`,
      `${fields[7]}: ${values.photos ? "✓" : "—"}`,
    ].join("\n");
    setSummary(text);
    setCopied(false);
    if (email) {
      window.location.assign(`mailto:${email}?subject=${encodeURIComponent(submitLabel)}&body=${encodeURIComponent(text)}`);
    }
  };

  const copy = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const smsHref = summary
    ? `sms:${phoneHref.replace(/^tel:/, "")}?&body=${encodeURIComponent(summary)}`
    : undefined;

  const input =
    "ef-input block w-full appearance-none rounded-none bg-transparent py-3 font-sans text-base text-ink outline-none placeholder:text-ink/35";

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="grid gap-x-10 sm:grid-cols-2">
      <Field k="name" label={fields[0]} required htmlFor={id("name")} error={show("name")} errorId={`${id("name")}-err`}>
        <input
          id={id("name")}
          type="text"
          autoComplete="name"
          aria-required
          aria-invalid={show("name") ? true : undefined}
          aria-describedby={`${id("name")}-err`}
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          onBlur={() => blur("name")}
          className={input}
        />
      </Field>

      <Field k="phone" label={fields[1]} required htmlFor={id("phone")} error={show("phone")} errorId={`${id("phone")}-err`}>
        <input
          id={id("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          aria-required
          aria-invalid={show("phone") ? true : undefined}
          aria-describedby={`${id("phone")}-err`}
          value={values.phone}
          onChange={(e) => set("phone", e.target.value)}
          onBlur={() => blur("phone")}
          className={input}
        />
      </Field>

      <Field k="email" label={fields[2]} htmlFor={id("email")} error={show("email")} errorId={`${id("email")}-err`}>
        <input
          id={id("email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-invalid={show("email") ? true : undefined}
          aria-describedby={`${id("email")}-err`}
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          onBlur={() => blur("email")}
          className={input}
        />
      </Field>

      <Field k="zip" label={fields[3]} required htmlFor={id("zip")} error={show("zip")} errorId={`${id("zip")}-err`}>
        <input
          id={id("zip")}
          type="text"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={5}
          aria-required
          aria-invalid={show("zip") ? true : undefined}
          aria-describedby={`${id("zip")}-err`}
          value={values.zip}
          onChange={(e) => set("zip", e.target.value.replace(/\D/g, "").slice(0, 5))}
          onBlur={() => blur("zip")}
          className={input}
        />
      </Field>

      <fieldset
        data-field="services"
        data-invalid={show("services") ? "" : undefined}
        aria-describedby={`${id("services")}-err`}
        className="pt-2 sm:col-span-2"
      >
        <legend className="font-sans text-[0.8125rem] font-medium tracking-[0.02em] text-ink/75">
          {fields[4]}
          <span aria-hidden className="ml-1 text-sacred">
            *
          </span>
        </legend>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {services.map((s) => {
            const checked = values.services.includes(s);
            return (
              <label
                key={s}
                className="ef-pill group/pill relative inline-flex h-11 cursor-pointer items-center overflow-hidden border border-ink/18 px-4 font-sans text-sm text-ink transition-colors duration-300 select-none hover:border-ink/45 has-[:checked]:border-ink has-[:checked]:text-white"
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => {
                    set("services", checked ? values.services.filter((x) => x !== s) : [...values.services, s]);
                    blur("services");
                  }}
                />
                <span aria-hidden className="ef-pill-fill absolute inset-0 bg-ink" />
                <span aria-hidden className="ef-pill-ring pointer-events-none absolute inset-0" />
                <span className="relative flex items-center gap-2.5">
                  <span aria-hidden className="relative block size-3.5">
                    <svg viewBox="0 0 14 14" className="ef-pill-plus absolute inset-0 size-3.5 text-sacred" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M7 1v12M1 7h12" />
                    </svg>
                    <svg viewBox="0 0 14 14" className="ef-pill-check absolute inset-0 size-3.5 text-sacred" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square">
                      <path d="M2 7.5l3.2 3L12 3.5" />
                    </svg>
                  </span>
                  {s}
                </span>
              </label>
            );
          })}
        </div>
        <p id={`${id("services")}-err`} className="min-h-7 pt-2 font-sans text-[0.8125rem] text-ember">
          {show("services") ?? ""}
        </p>
      </fieldset>

      <Field
        k="description"
        label={fields[5]}
        required
        htmlFor={id("description")}
        error={show("description")}
        errorId={`${id("description")}-err`}
        className="sm:col-span-2"
      >
        <textarea
          id={id("description")}
          rows={4}
          aria-required
          aria-invalid={show("description") ? true : undefined}
          aria-describedby={`${id("description")}-err`}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          onBlur={() => blur("description")}
          className={`${input} min-h-32 resize-y`}
        />
      </Field>

      <Field k="timeline" label={fields[6]} htmlFor={id("timeline")} errorId={`${id("timeline")}-err`}>
        <input
          id={id("timeline")}
          type="text"
          value={values.timeline}
          onChange={(e) => set("timeline", e.target.value)}
          className={input}
        />
      </Field>

      <div data-field="photos" className="flex items-center pt-2 pb-9 sm:pt-9">
        <label className="group/sw flex cursor-pointer items-center gap-4 font-sans text-[0.9375rem] text-ink select-none">
          <input
            type="checkbox"
            role="switch"
            className="peer sr-only"
            checked={values.photos}
            onChange={(e) => set("photos", e.target.checked)}
          />
          <span
            aria-hidden
            className="relative block h-7 w-12 shrink-0 border border-ink/25 bg-paper transition-colors duration-300 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-sacred group-has-[:checked]/sw:border-sacred group-has-[:checked]/sw:bg-sacred"
          >
            <span className="absolute top-[3px] left-[3px] block size-5 bg-ink transition-[translate,background-color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-has-[:checked]/sw:translate-x-5 group-has-[:checked]/sw:bg-white" />
          </span>
          {fields[7]}
        </label>
      </div>

      <div className="flex flex-col gap-5 pt-2 sm:col-span-2 sm:flex-row sm:items-center">
        <button
          type="submit"
          className="group relative inline-flex h-14 cursor-pointer items-center justify-center gap-3 overflow-hidden bg-sacred px-8 font-sans text-[0.9375rem] font-medium text-white transition-colors duration-300 hover:bg-ember"
        >
          <span
            aria-hidden
            className="absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-white/20 opacity-0 transition-[translate,opacity] duration-700 group-hover:translate-x-[420%] group-hover:opacity-100"
          />
          <span className="relative">{submitLabel}</span>
          <Arrow className="relative size-4 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
        <a
          href={phoneHref}
          className="inline-flex h-14 items-center justify-center gap-2.5 border border-ink/20 px-7 font-sans text-[0.9375rem] font-medium text-ink transition-colors duration-200 hover:border-ink"
        >
          {phoneLabel}
        </a>
      </div>

      {/* Ready to send */}
      <div role="status" aria-live="polite" className="sm:col-span-2">
        {summary ? (
          <div className="rise-in mt-8 border border-ink/12 bg-linen p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <svg viewBox="0 0 24 24" aria-hidden className="mt-0.5 size-6 shrink-0 text-sacred" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square">
                <path d="M4 12.5l5 5L20 6.5" pathLength={1} className="ef-tick" />
              </svg>
              <p className="font-sans text-base leading-relaxed text-ink sm:text-lg">{readyNote}</p>
            </div>
            <pre className="mt-6 overflow-x-auto border-l-2 border-sacred bg-paper px-5 py-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-ink/80">
              {summary}
            </pre>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={smsHref}
                className="inline-flex h-12 items-center gap-2.5 bg-ink px-5 font-sans text-sm font-medium text-white transition-colors hover:bg-ink-700 [@media(pointer:fine)]:hidden"
              >
                Text these details
              </a>
              <button
                type="button"
                onClick={copy}
                className="inline-flex h-12 cursor-pointer items-center gap-2.5 border border-ink/20 px-5 font-sans text-sm font-medium text-ink transition-colors hover:border-ink"
              >
                {copied ? "Copied" : "Copy details"}
              </button>
              <a
                href={phoneHref}
                className="inline-flex h-12 items-center gap-2.5 bg-sacred px-5 font-sans text-sm font-medium text-white transition-colors hover:bg-ember"
              >
                {phoneLabel}
              </a>
            </div>
          </div>
        ) : null}
      </div>
    </form>
  );
}

function Field({
  k,
  label,
  required = false,
  htmlFor,
  error,
  errorId,
  className = "",
  children,
}: {
  k: Key;
  label: string;
  required?: boolean;
  htmlFor: string;
  error?: string;
  errorId: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-field={k} data-invalid={error ? "" : undefined} className={`ef-field pt-2 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="block font-sans text-[0.8125rem] font-medium tracking-[0.02em] text-ink/75 transition-colors duration-300 [.ef-field:focus-within_&]:text-ink"
      >
        {label}
        {required ? (
          <span aria-hidden className="ml-1 text-sacred">
            *
          </span>
        ) : null}
      </label>
      <div className="relative">
        {children}
        <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-ink/22" />
        <span aria-hidden className="ef-line pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-sacred" />
      </div>
      <p id={errorId} className="min-h-7 pt-2 font-sans text-[0.8125rem] text-ember">
        {error ?? ""}
      </p>
    </div>
  );
}
