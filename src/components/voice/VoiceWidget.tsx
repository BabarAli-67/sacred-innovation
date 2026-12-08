"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { contact } from "@/lib/brand";
import { ASSISTANT_NAME, IDLE_TIMEOUT_MS, MAX_SESSION_MS } from "@/lib/voice/protocol";
import { VoiceCall, type CallNotice, type CallProblem, type CallSnapshot, type CallState } from "@/lib/voice/voice-call";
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

const minutes = (ms: number) => `${Math.round(ms / 60_000)} minutes`;
const seconds = (ms: number) => `${Math.round(ms / 1000)} seconds`;

/** m:ss, for the time left in a session and the wait before retrying. */
const clock = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const PROBLEM: Record<CallProblem, string> = {
  unsupported: "This browser can't run voice assistance. Try the latest Chrome, Edge, Safari or Firefox.",
  insecure: "Voice assistance needs a secure (https) connection.",
  "mic-denied": "Microphone access is blocked. Allow it for this site in your browser, then try again.",
  "mic-missing": "No microphone was found. Connect one and try again.",
  "mic-busy": "Your microphone is in use by another app. Close it and try again.",
  "mic-lost": "The microphone was disconnected, so the session ended.",
  unavailable: `Voice assistance isn't available right now. Please call ${contact.phoneDisplay}.`,
  "rate-limited": "You've started several sessions in a short time. Please wait a little before trying again.",
  busy: `${ASSISTANT_NAME} is helping other visitors right now. Please try again shortly.`,
  quota: `Voice assistance has reached its limit for now. Please try again later, or call ${contact.phoneDisplay}.`,
  "connect-failed": `${ASSISTANT_NAME} couldn't connect. Check your connection and try again.`,
  "connection-lost": "The connection dropped. Check your connection and try again.",
};

const NOTICE: Record<CallNotice, string> = {
  inactive: "Session ended due to inactivity.",
  "time-limit": `Session ended: sessions last up to ${minutes(MAX_SESSION_MS)}. Start a new one any time.`,
  hidden: "Session ended because you left this tab.",
};

function hint(snap: CallSnapshot) {
  const { state, muted, problem, notice, idleWarning } = snap;
  switch (state) {
    case "idle":
      return notice ? NOTICE[notice] : `Ask ${ASSISTANT_NAME} about our services, service area or how estimates work.`;
    case "connecting":
      return "Setting up a secure line…";
    case "listening":
      if (idleWarning) return "Still there? The session will end soon if nothing is said.";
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

function StopIcon({ className }: { className?: string }) {
  return (
    <svg {...stroke} className={className}>
      <rect x="6.5" y="6.5" width="11" height="11" />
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
 * Re-renders once a second while `on`, for the countdowns. Starts as null
 * (the clock is only read after mount, never while prerendering).
 */
function useNow(on: boolean) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    if (!on) return;
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [on]);
  return now;
}

/**
 * Luna, the site-wide voice assistant: a launcher fixed to the bottom-right
 * corner that opens a small panel. The panel shows the session's state in
 * words (Idle, Connecting, Listening, Speaking, Error) beside level bars,
 * the time left, and Start Voice Assistance, Mute/Unmute and End
 * Assistance.
 *
 * Closing the panel (×, Escape or the launcher) ends the session: nothing
 * keeps listening or streaming once the panel is gone. Sessions also end
 * themselves after a short silence, at their time cap, and when the tab is
 * hidden or the page is left (see VoiceCall in lib/voice).
 */
export default function VoiceWidget() {
  const [call] = useState(() => new VoiceCall());
  const snap = useSyncExternalStore(call.subscribe, call.getSnapshot, call.getSnapshot);
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const statusId = useId();
  const launcher = useRef<HTMLButtonElement | null>(null);
  const primary = useRef<HTMLButtonElement | null>(null);
  const stop = useRef<HTMLButtonElement | null>(null);

  const { state, muted, endsAt, retryAt } = snap;
  const inSession = state === "connecting" || state === "listening" || state === "speaking";
  const now = useNow(open && (inSession || Boolean(retryAt)));
  const left = endsAt && now !== null ? Math.min(MAX_SESSION_MS, endsAt - now) : null;
  const wait = retryAt && now !== null && retryAt > now ? retryAt - now : 0;

  // End the session if the widget ever unmounts.
  useEffect(() => () => call.end(), [call]);

  /** Closing the panel always ends the session and releases the microphone. */
  const closePanel = () => {
    call.end();
    setOpen(false);
    launcher.current?.focus();
  };

  // Escape closes the panel, ending the session.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      call.end();
      setOpen(false);
      launcher.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, call]);

  // The panel's buttons change as a session starts and ends; when the one
  // that had focus disappears, put focus on the one that replaced it.
  // (Browsers may still report the removed button as focused at this point,
  // so a detached element counts as lost focus too.)
  useEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    if (active && active !== document.body && active.isConnected) return;
    (inSession ? stop : primary).current?.focus();
  }, [inSession, open]);

  const openPanel = () => {
    setOpen(true);
    requestAnimationFrame(() => primary.current?.focus());
  };

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open ? (
        <section
          id={panelId}
          role="dialog"
          aria-label={`${ASSISTANT_NAME}, voice assistant`}
          aria-describedby={statusId}
          className={`pointer-events-auto w-[min(22rem,calc(100vw-2rem))] origin-bottom-right border border-white/10 bg-ink text-white shadow-[0_32px_64px_-28px_rgb(0_0_0/0.7)] transition-[opacity,translate,scale] duration-300 ${EASE} starting:translate-y-2 starting:scale-95 starting:opacity-0 motion-reduce:transition-none`}
        >
          <header className="flex items-center justify-between gap-3 border-b border-white/10 py-2 pr-2 pl-5">
            <p className="flex min-w-0 items-center gap-2.5 font-sans text-[0.6875rem] tracking-[0.26em] text-white/60 uppercase">
              <span aria-hidden className="block size-1.5 shrink-0 bg-sacred" />
              <span className="font-medium text-white">{ASSISTANT_NAME}</span>
              <span aria-hidden className="text-white/30">
                ·
              </span>
              <span className="truncate">Voice assistant</span>
            </p>
            <div className="flex items-center gap-1">
              {left !== null && inSession ? (
                <span
                  className={`font-sans text-xs tabular-nums ${left <= 30_000 ? "text-sacred" : "text-white/50"}`}
                  aria-label={`${clock(left)} left in this session`}
                  role="timer"
                >
                  {clock(left)}
                </span>
              ) : null}
              <button
                type="button"
                onClick={closePanel}
                aria-label={inSession ? "End assistance and close" : `Close ${ASSISTANT_NAME}`}
                className={`grid size-10 cursor-pointer place-items-center text-white/60 transition-colors duration-200 hover:text-white ${RING}`}
              >
                <CloseIcon className="size-4" />
              </button>
            </div>
          </header>

          <div className="px-5 pt-6 pb-5">
            <div id={statusId} role="status" aria-live="polite" aria-atomic="true">
              <div className="flex items-end justify-between gap-4">
                <p className="flex items-baseline gap-3 font-display text-[2rem] leading-none">
                  <span className={state === "error" ? "text-sacred" : ""}>{LABEL[state]}</span>
                  {inSession && muted ? (
                    <span className="border border-white/25 px-1.5 py-0.5 font-sans text-[0.625rem] tracking-[0.2em] text-white/70 uppercase">
                      Muted
                    </span>
                  ) : null}
                </p>
                <VoiceLevels state={state} muted={muted} levels={call.levels} />
              </div>
              <p
                className={`mt-3 min-h-[2.75rem] font-sans text-sm leading-relaxed text-pretty ${
                  snap.idleWarning || snap.notice ? "text-white/85" : "text-white/65"
                }`}
              >
                {hint(snap)}
              </p>
            </div>

            <div className="mt-5 flex gap-2 border-t border-white/10 pt-5">
              {inSession ? (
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
                    key="stop"
                    ref={stop}
                    type="button"
                    onClick={() => call.end()}
                    className={`inline-flex h-12 flex-[1.4] cursor-pointer items-center justify-center gap-2 bg-sacred font-sans text-sm font-medium whitespace-nowrap text-white transition-colors duration-200 hover:bg-ember ${RING}`}
                  >
                    <StopIcon className="size-3.5" />
                    End Assistance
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
                  disabled={wait > 0}
                  className={`group inline-flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 bg-sacred font-sans text-sm font-medium text-white transition-colors duration-200 hover:bg-ember disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/60 ${RING}`}
                >
                  <MicIcon className="size-4" />
                  {wait > 0 ? (
                    <span className="tabular-nums">Try again in {clock(wait)}</span>
                  ) : state === "error" ? (
                    "Try again"
                  ) : (
                    "Start Voice Assistance"
                  )}
                </button>
              )}
            </div>

            <p className="mt-4 font-sans text-[0.75rem] leading-relaxed text-white/45">
              Uses your microphone; audio is processed by Google Gemini. Sessions end after{" "}
              {seconds(IDLE_TIMEOUT_MS)} of silence or {minutes(MAX_SESSION_MS)}. Or call{" "}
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
        aria-label={open ? `Close ${ASSISTANT_NAME}${inSession ? " and end assistance" : ""}` : `Talk to ${ASSISTANT_NAME}, our voice assistant`}
        className={[
          "group pointer-events-auto relative inline-flex h-14 cursor-pointer items-center border border-white/15 bg-ink text-white shadow-[0_18px_40px_-18px_rgb(0_0_0/0.7)] transition-colors duration-300",
          RING,
          inSession ? "" : "hover:border-sacred",
        ].join(" ")}
      >
        <span className="grid size-14 place-items-center">
          {inSession ? (
            <VoiceLevels state={state} muted={muted} levels={call.levels} size="sm" />
          ) : (
            <MicIcon className={`size-5 transition-colors duration-300 ${state === "error" ? "text-sacred" : "group-hover:text-sacred"}`} />
          )}
        </span>
        <span aria-hidden className={`hidden pr-5 font-sans text-sm font-medium whitespace-nowrap ${open ? "" : "lg:block"}`}>
          Talk to {ASSISTANT_NAME}
        </span>
      </button>
    </div>
  );
}
