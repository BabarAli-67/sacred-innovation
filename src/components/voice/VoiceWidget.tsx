"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { contact } from "@/lib/brand";
import { VoiceCall, type CallNotice, type CallProblem, type CallState } from "@/lib/voice/voice-call";
import VoiceLevels from "./VoiceLevels";
import "./voice.css";

/* ------------------------------------------------------------------ copy */

const LABEL: Record<CallState, string> = {
  idle: "Idle",
  connecting: "Connecting",
  listening: "Listening",
  speaking: "Speaking",
  error: "Error",
};

const PROBLEM: Record<CallProblem, string> = {
  unsupported: "This browser can't run voice calls. Try the latest Chrome, Edge, Safari or Firefox.",
  insecure: "Voice calls need a secure (https) connection.",
  "mic-denied": "Microphone access is blocked. Allow it for this site in your browser, then try again.",
  "mic-missing": "No microphone was found. Connect one and try again.",
  "mic-busy": "Your microphone is in use by another app. Close it and try again.",
  "mic-lost": "The microphone was disconnected, so the call ended.",
  unavailable: `Voice calls aren't available right now. Please call ${contact.phoneDisplay}.`,
  "rate-limited": "Too many calls in a short time. Please wait a few minutes and try again.",
  "connect-failed": "We couldn't connect the call. Check your connection and try again.",
  "connection-lost": "The call dropped. Check your connection and try again.",
};

const NOTICE: Record<CallNotice, string> = {
  "time-limit": "The call reached its time limit. Start a new one any time.",
};

function hint(state: CallState, muted: boolean, problem: CallProblem | null, notice: CallNotice | null) {
  switch (state) {
    case "idle":
      return notice ? NOTICE[notice] : "Ask about our services, service area or how estimates work.";
    case "connecting":
      return "Setting up a secure line…";
    case "listening":
      return muted ? "Your microphone is muted." : "Go ahead, I'm listening.";
    case "speaking":
      return "Speak any time to interrupt.";
    case "error":
      return problem ? PROBLEM[problem] : PROBLEM["connect-failed"];
  }
}

/* ----------------------------------------------------------------- icons */

const stroke = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function MicIcon({ className, off = false }: { className?: string; off?: boolean }) {
  return (
    <svg {...stroke} className={className}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" />
      {off ? <path d="M4 4l16 16" /> : null}
    </svg>
  );
}

function HangUpIcon({ className }: { className?: string }) {
  return (
    <svg {...stroke} className={className}>
      <path d="M3.2 14.6c4.9-4.4 12.7-4.4 17.6 0l-1.9 2.6a1 1 0 0 1-1.3.3l-2.5-1.3a1 1 0 0 1-.5-1v-1.6a11 11 0 0 0-5.2 0v1.6a1 1 0 0 1-.5 1l-2.5 1.3a1 1 0 0 1-1.3-.3Z" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg {...stroke} strokeLinecap="square" className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

/* ---------------------------------------------------------------- widget */

const RING = "outline-none focus-visible:ring-2 focus-visible:ring-sacred focus-visible:ring-offset-2 focus-visible:ring-offset-ink";
const EASE = "ease-[cubic-bezier(0.22,1,0.36,1)]";

/**
 * The site-wide voice assistant: a launcher fixed to the bottom-right
 * corner that opens a small call panel. The panel shows the call's state
 * in words (Idle, Connecting, Listening, Speaking, Error) beside level
 * bars, with Start, Mute/Unmute and End call. Closing the panel keeps the
 * call going; the launcher then pulses red until the call ends.
 *
 * Rendered once by the root layout, on every page. The site's links load
 * a new document, so leaving the page ends the call cleanly (VoiceCall
 * hangs up on pagehide). The call itself lives in VoiceCall (lib/voice).
 */
export default function VoiceWidget() {
  const [call] = useState(() => new VoiceCall());
  const snap = useSyncExternalStore(call.subscribe, call.getSnapshot, call.getSnapshot);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const statusId = useId();
  const launcher = useRef<HTMLButtonElement | null>(null);
  const primary = useRef<HTMLButtonElement | null>(null);
  const hangUp = useRef<HTMLButtonElement | null>(null);

  const { state, muted, problem, notice } = snap;
  const inCall = state === "connecting" || state === "listening" || state === "speaking";

  // Hang up if the widget ever unmounts.
  useEffect(() => () => call.end(), [call]);

  // Escape closes the panel (the call keeps going) and returns focus.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      launcher.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // The panel's buttons change as the call starts and ends; when the one
  // that had focus disappears, put focus on the one that replaced it.
  // (Browsers may still report the removed button as focused at this point,
  // so a detached element counts as lost focus too.)
  useEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    if (active && active !== document.body && active.isConnected) return;
    (inCall ? hangUp : primary).current?.focus();
  }, [inCall, open]);

  const openPanel = () => {
    setOpen(true);
    requestAnimationFrame(() => primary.current?.focus());
  };

  const closePanel = () => {
    setOpen(false);
    if (!inCall) call.reset();
    launcher.current?.focus();
  };

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open ? (
        <section
          id={panelId}
          role="dialog"
          aria-label="Voice assistant"
          aria-describedby={statusId}
          className={`pointer-events-auto w-[min(22rem,calc(100vw-2rem))] origin-bottom-right border border-white/10 bg-ink text-white shadow-[0_32px_64px_-28px_rgb(0_0_0/0.7)] transition-[opacity,translate,scale] duration-300 ${EASE} starting:translate-y-2 starting:scale-95 starting:opacity-0 motion-reduce:transition-none`}
        >
          <header className="flex items-center justify-between border-b border-white/10 py-2 pr-2 pl-5">
            <p className="flex items-center gap-2.5 font-sans text-[0.6875rem] tracking-[0.26em] text-white/60 uppercase">
              <span aria-hidden className="block size-1.5 bg-sacred" />
              Voice assistant
            </p>
            <button
              type="button"
              onClick={closePanel}
              aria-label={inCall ? "Hide call controls" : "Close voice assistant"}
              className={`grid size-10 cursor-pointer place-items-center text-white/60 transition-colors duration-200 hover:text-white ${RING}`}
            >
              <CloseIcon className="size-4" />
            </button>
          </header>

          <div className="px-5 pt-6 pb-5">
            <div id={statusId} role="status" aria-live="polite" aria-atomic="true">
              <div className="flex items-end justify-between gap-4">
                <p className="flex items-baseline gap-3 font-display text-[2rem] leading-none">
                  <span className={state === "error" ? "text-sacred" : ""}>{LABEL[state]}</span>
                  {inCall && muted ? (
                    <span className="border border-white/25 px-1.5 py-0.5 font-sans text-[0.625rem] tracking-[0.2em] text-white/70 uppercase">
                      Muted
                    </span>
                  ) : null}
                </p>
                <VoiceLevels state={state} muted={muted} levels={call.levels} />
              </div>
              <p className="mt-3 min-h-[2.75rem] font-sans text-sm leading-relaxed text-pretty text-white/65">
                {hint(state, muted, problem, notice)}
              </p>
            </div>

            <div className="mt-5 flex gap-2 border-t border-white/10 pt-5">
              {inCall ? (
                <>
                  <button
                    key="mute"
                    ref={primary}
                    type="button"
                    onClick={() => call.setMuted(!muted)}
                    aria-pressed={muted}
                    disabled={state === "connecting"}
                    className={`inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 border font-sans text-sm font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-40 ${RING} ${
                      muted ? "border-white bg-white text-ink" : "border-white/25 text-white hover:border-white/60"
                    }`}
                  >
                    <MicIcon off={muted} className="size-4" />
                    {muted ? "Unmute" : "Mute"}
                  </button>
                  <button
                    key="end"
                    ref={hangUp}
                    type="button"
                    onClick={() => call.end()}
                    className={`inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 bg-sacred font-sans text-sm font-medium text-white transition-colors duration-200 hover:bg-ember ${RING}`}
                  >
                    <HangUpIcon className="size-4" />
                    End call
                  </button>
                </>
              ) : (
                // Keyed apart from Mute, so React never turns the focused
                // Start button into the (disabled) Mute button in place.
                <button
                  key="start"
                  ref={primary}
                  type="button"
                  onClick={() => call.start()}
                  className={`group inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 bg-sacred font-sans text-sm font-medium text-white transition-colors duration-200 hover:bg-ember ${RING}`}
                >
                  <MicIcon className="size-4" />
                  {state === "error" ? "Try again" : "Start call"}
                </button>
              )}
            </div>

            <p className="mt-4 font-sans text-[0.75rem] leading-relaxed text-white/45">
              Uses your microphone. Audio is processed by Google Gemini. For anything else, call{" "}
              <a href={contact.phoneHref} className={`text-white/75 underline underline-offset-2 hover:text-white ${RING}`}>
                {contact.phoneDisplay}
              </a>
              .
            </p>
          </div>
        </section>
      ) : null}

      <button
        ref={launcher}
        type="button"
        onClick={() => (open ? closePanel() : openPanel())}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={inCall ? `Voice call: ${LABEL[state]}. ${open ? "Hide" : "Show"} call controls` : "Talk to us: voice assistant"}
        className={[
          "group pointer-events-auto relative inline-flex h-14 cursor-pointer items-center border border-white/15 bg-ink text-white shadow-[0_18px_40px_-18px_rgb(0_0_0/0.7)] transition-colors duration-300",
          RING,
          inCall && !open ? "vc-live" : "",
          inCall ? "" : "hover:border-sacred",
        ].join(" ")}
      >
        <span className="grid size-14 place-items-center">
          {inCall ? (
            <VoiceLevels state={state} muted={muted} levels={call.levels} size="sm" />
          ) : (
            <MicIcon className={`size-5 transition-colors duration-300 ${state === "error" ? "text-sacred" : "group-hover:text-sacred"}`} />
          )}
        </span>
        <span
          aria-hidden
          className={`hidden overflow-hidden pr-5 font-sans text-sm font-medium whitespace-nowrap lg:block ${open ? "lg:hidden" : ""}`}
        >
          {inCall ? LABEL[state] : "Talk to us"}
        </span>
      </button>
    </div>
  );
}
