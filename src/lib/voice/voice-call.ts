import {
  CALL_CONNECTED_CUE,
  IDLE_TIMEOUT_MS,
  IDLE_WARNING_MS,
  INPUT_SAMPLE_RATE,
  MAX_SESSION_MS,
  OUTPUT_SAMPLE_RATE,
  VOICE_SESSION_PATH,
  type VoiceSessionGrant,
  type VoiceSessionRefusal,
} from "./protocol";

/**
 * One voice session with the Gemini Live API, in the browser, over a
 * WebSocket the browser opens itself with a single-use pass from
 * /api/voice/session (the API key stays on the server).
 *
 *   mic → capture worklet (16 kHz PCM) → WebSocket → Live API
 *   Live API → WebSocket → player worklet (24 kHz PCM) → speakers
 *
 * Barge-in: the API listens for speech while it talks; when the visitor
 * starts speaking it stops generating and sends `interrupted`, and the
 * player drops everything queued at once.
 *
 * Usage limits, so no session runs on unattended: it ends itself after
 * IDLE_TIMEOUT_MS without speech from either side or a button press, at
 * MAX_SESSION_MS whatever happens, and the moment the tab is hidden or the
 * page is left. Ending always releases the socket, the microphone and the
 * audio graph.
 *
 * The class knows nothing about React: the widget subscribes to its
 * snapshot (useSyncExternalStore) and reads its levels each frame.
 */

export type CallState = "idle" | "connecting" | "listening" | "speaking" | "error";

/** Why a session could not start or did not last. */
export type CallProblem =
  | "unsupported"
  | "insecure"
  | "mic-denied"
  | "mic-missing"
  | "mic-busy"
  | "mic-lost"
  | "unavailable"
  | "rate-limited"
  | "busy"
  | "quota"
  | "connect-failed"
  | "connection-lost";

/** Why a session that went fine ended without the visitor ending it. */
export type CallNotice = "time-limit" | "inactive" | "hidden";

export type CallSnapshot = {
  state: CallState;
  muted: boolean;
  problem: CallProblem | null;
  notice: CallNotice | null;
  /** Nothing heard for a while: the session is about to end itself. */
  idleWarning: boolean;
  /** When the running session hits its time cap (epoch ms). */
  endsAt: number | null;
  /** After a refusal, when a new session may be requested (epoch ms). */
  retryAt: number | null;
};

const IDLE: CallSnapshot = {
  state: "idle",
  muted: false,
  problem: null,
  notice: null,
  idleWarning: false,
  endsAt: null,
  retryAt: null,
};

const CONNECT_TIMEOUT_MS = 12_000;
const CHUNK_MS = 40;
/** Past this much unsent data the network is not keeping up; drop mic chunks rather than lag. */
const MAX_BUFFERED_BYTES = 256 * 1024;
/** Mic loudness (RMS, 0–1) that counts as the visitor speaking, held for SPEECH_CHUNKS chunks in a row. */
const SPEECH_LEVEL = 0.02;
const SPEECH_CHUNKS = 3;
const IDLE_CHECK_MS = 500;
/** A close from the API whose reason mentions these means the key's quota is spent. */
const QUOTA_REASON = /quota|resource[\s_-]*exhausted|rate[\s_-]*limit/i;

class CallError extends Error {
  constructor(
    readonly problem: CallProblem,
    readonly retryAt: number | null = null,
  ) {
    super(problem);
  }
}

/* ---------------------------------------------------------------- helpers */

function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function fromBase64(data: string) {
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length & ~1); // whole 16-bit samples only
  for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function micProblem(error: unknown): CallProblem {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "mic-denied";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "mic-missing";
  if (name === "NotReadableError" || name === "AbortError") return "mic-busy";
  return "mic-denied";
}

function preflight(): CallProblem | null {
  if (typeof window === "undefined") return "unsupported";
  if (!window.isSecureContext) return "insecure";
  if (
    !navigator.mediaDevices?.getUserMedia ||
    typeof AudioContext === "undefined" ||
    typeof AudioWorkletNode === "undefined" ||
    typeof WebSocket === "undefined"
  ) {
    return "unsupported";
  }
  return null;
}

async function requestGrant(): Promise<VoiceSessionGrant> {
  let res: Response;
  try {
    res = await fetch(VOICE_SESSION_PATH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
      cache: "no-store",
    });
  } catch {
    throw new CallError("connect-failed");
  }
  if (res.ok) return (await res.json()) as VoiceSessionGrant;

  if (res.status === 503) throw new CallError("unavailable");
  if (res.status === 429) {
    const seconds = Number(res.headers.get("retry-after"));
    const retryAt = Date.now() + (Number.isFinite(seconds) && seconds > 0 ? seconds : 60) * 1000;
    const body = (await res.json().catch(() => ({}))) as Partial<VoiceSessionRefusal>;
    const problem: CallProblem = body.error === "busy" ? "busy" : body.error === "quota" ? "quota" : "rate-limited";
    throw new CallError(problem, retryAt);
  }
  throw new CallError("connect-failed");
}

type ServerMessage = {
  setupComplete?: object;
  serverContent?: {
    interrupted?: boolean;
    turnComplete?: boolean;
    modelTurn?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] };
  };
  goAway?: { timeLeft?: string };
};

/* ------------------------------------------------------------------- call */

export class VoiceCall {
  private snapshot: CallSnapshot = IDLE;
  private listeners = new Set<() => void>();
  private level = { input: 0, output: 0 };

  /** Bumped on every start and teardown; async steps from an older session see the change and stop. */
  private call = 0;
  private ws: WebSocket | null = null;
  private stream: MediaStream | null = null;
  private micCtx: AudioContext | null = null;
  private outCtx: AudioContext | null = null;
  private capture: AudioWorkletNode | null = null;
  private player: AudioWorkletNode | null = null;
  private inputRate = INPUT_SAMPLE_RATE;
  private streamPaused = false;
  private lastActivity = 0;
  private loudChunks = 0;
  private disposers: (() => void)[] = [];

  /* -- store interface (useSyncExternalStore) -- */

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.snapshot;

  /** Current loudness, 0–1, of the visitor's mic and of the assistant's voice. */
  levels = () => this.level;

  private set(next: Partial<CallSnapshot>) {
    this.snapshot = { ...this.snapshot, ...next };
    for (const listener of this.listeners) listener();
  }

  get active() {
    const { state } = this.snapshot;
    return state === "connecting" || state === "listening" || state === "speaking";
  }

  /* -- controls -- */

  /** Call from the click (or key press) that starts the session: audio can only be unlocked inside one. */
  start() {
    if (this.active) return;
    const { retryAt } = this.snapshot;
    if (retryAt && Date.now() < retryAt) return;

    const problem = preflight();
    if (problem) {
      this.set({ ...IDLE, state: "error", problem });
      return;
    }

    const id = ++this.call;
    this.set({ ...IDLE, state: "connecting" });

    // Created synchronously inside the user's gesture so browsers (Safari
    // above all) let them run. The mic runs at the device's own rate; the
    // speaker side runs at the rate the API speaks in.
    this.micCtx = new AudioContext();
    this.outCtx = new AudioContext({ sampleRate: OUTPUT_SAMPLE_RATE });
    void this.micCtx.resume().catch(() => {});
    void this.outCtx.resume().catch(() => {});

    // Leaving the tab or the page, or losing the network, ends the session
    // at once, including while it is still connecting.
    const live = () => id === this.call;
    const onVisibility = () => document.visibilityState === "hidden" && live() && this.end("hidden");
    const onPageHide = () => live() && this.end();
    const onOffline = () => live() && this.fail("connection-lost");
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("offline", onOffline);
    this.disposers.push(() => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("offline", onOffline);
    });

    this.connect(id).catch((error: unknown) => {
      if (!live()) return;
      if (!(error instanceof CallError)) console.error("[voice] session failed to start:", error);
      if (error instanceof CallError) this.fail(error.problem, error.retryAt);
      else this.fail("connect-failed");
    });
  }

  /** Ends the session and releases everything. Safe to call at any point, including while connecting. */
  end(notice: CallNotice | null = null) {
    const { retryAt } = this.snapshot;
    this.teardown();
    this.set({ ...IDLE, notice, retryAt: retryAt && retryAt > Date.now() ? retryAt : null });
  }

  /** Clear an error or notice without starting a session (a pending retry wait is kept). */
  reset() {
    if (this.active) return;
    const { retryAt } = this.snapshot;
    this.set({ ...IDLE, retryAt: retryAt && retryAt > Date.now() ? retryAt : null });
  }

  setMuted(muted: boolean) {
    if (!this.active || muted === this.snapshot.muted) return;
    for (const track of this.stream?.getAudioTracks() ?? []) track.enabled = !muted;
    if (muted) {
      this.level.input = 0;
      this.pauseStream();
    }
    this.touch();
    this.set({ muted });
  }

  /* -- connection -- */

  private async connect(id: number) {
    const micCtx = this.micCtx!;
    const outCtx = this.outCtx!;
    const live = () => id === this.call;

    const microphone = navigator.mediaDevices
      .getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })
      .then(
        (stream) => {
          if (!live()) {
            for (const track of stream.getTracks()) track.stop();
            throw new CallError("connect-failed");
          }
          this.stream = stream;
          for (const track of stream.getAudioTracks()) track.enabled = !this.snapshot.muted;
          return stream;
        },
        (error: unknown) => {
          throw new CallError(micProblem(error));
        },
      );

    const [stream, grant] = await Promise.all([
      microphone,
      requestGrant(),
      micCtx.audioWorklet.addModule("/voice/capture-worklet.js"),
      outCtx.audioWorklet.addModule("/voice/player-worklet.js"),
    ]);
    if (!live()) return;

    // Speakers: the player worklet, fed by the socket.
    const player = new AudioWorkletNode(outCtx, "sacred-voice-player", {
      numberOfInputs: 0,
      numberOfOutputs: 1,
      outputChannelCount: [1],
    });
    player.port.onmessage = (event: MessageEvent) => this.onPlayer(id, event.data);
    player.connect(outCtx.destination);
    this.player = player;

    // The line: open the socket, send the setup, wait for the API's go-ahead.
    await this.openLine(id, grant);
    if (!live()) return;

    // Microphone: capture worklet → socket. It feeds a silent gain so the
    // browser keeps pulling audio through it without playing the mic back.
    const source = micCtx.createMediaStreamSource(stream);
    const capture = new AudioWorkletNode(micCtx, "sacred-voice-capture", {
      numberOfInputs: 1,
      numberOfOutputs: 1,
      outputChannelCount: [1],
      processorOptions: { targetRate: INPUT_SAMPLE_RATE, chunkMs: CHUNK_MS },
    });
    capture.port.onmessage = (event: MessageEvent) => this.onCapture(id, event.data);
    const sink = micCtx.createGain();
    sink.gain.value = 0;
    source.connect(capture).connect(sink).connect(micCtx.destination);
    this.capture = capture;
    this.disposers.push(() => {
      source.disconnect();
      sink.disconnect();
    });

    // The microphone going away ends the session.
    const track = stream.getAudioTracks()[0];
    const onTrackEnded = () => live() && this.fail("mic-lost");
    track?.addEventListener("ended", onTrackEnded);

    // The time cap, and the inactivity watch.
    const cap = window.setTimeout(() => live() && this.end("time-limit"), MAX_SESSION_MS);
    this.touch();
    const watch = window.setInterval(() => live() && this.checkIdle(), IDLE_CHECK_MS);
    this.disposers.push(() => {
      track?.removeEventListener("ended", onTrackEnded);
      window.clearTimeout(cap);
      window.clearInterval(watch);
    });

    // Ask the assistant to open the conversation.
    this.send({ realtimeInput: { text: CALL_CONNECTED_CUE } });
    this.set({ state: "listening", endsAt: Date.now() + MAX_SESSION_MS });
  }

  private openLine(id: number, grant: VoiceSessionGrant) {
    return new Promise<void>((resolve, reject) => {
      const ws = new WebSocket(grant.url);
      ws.binaryType = "arraybuffer";
      this.ws = ws;
      let ready = false;

      const timeout = window.setTimeout(() => reject(new CallError("connect-failed")), CONNECT_TIMEOUT_MS);
      this.disposers.push(() => window.clearTimeout(timeout));

      ws.onopen = () => {
        // The session's real setup is locked into the pass on the server;
        // the API still expects a setup message first.
        ws.send(JSON.stringify({ setup: { model: grant.model } }));
      };

      ws.onmessage = (event: MessageEvent) => {
        if (id !== this.call) return;
        let message: ServerMessage;
        try {
          const text = typeof event.data === "string" ? event.data : new TextDecoder().decode(event.data as ArrayBuffer);
          message = JSON.parse(text) as ServerMessage;
        } catch {
          return;
        }
        if (message.setupComplete && !ready) {
          ready = true;
          window.clearTimeout(timeout);
          resolve();
        }
        this.onServer(message);
      };

      ws.onerror = () => {
        // The close event that follows carries the detail.
      };

      ws.onclose = (event: CloseEvent) => {
        if (id !== this.call) return;
        if (event.code !== 1000 || event.reason) {
          console.warn(`[voice] connection closed (${event.code})${event.reason ? `: ${event.reason}` : ""}`);
        }
        const quota = QUOTA_REASON.test(event.reason);
        if (!ready) {
          window.clearTimeout(timeout);
          reject(new CallError(quota ? "quota" : "connect-failed", quota ? Date.now() + 60_000 : null));
        } else {
          this.fail(quota ? "quota" : "connection-lost", quota ? Date.now() + 60_000 : null);
        }
      };
    });
  }

  /* -- activity -- */

  /** Something happened (speech either way, a button): restart the inactivity clock. */
  private touch() {
    this.lastActivity = performance.now();
    if (this.snapshot.idleWarning) this.set({ idleWarning: false });
  }

  private checkIdle() {
    const { state, idleWarning } = this.snapshot;
    // The assistant talking is activity; the clock runs while nobody is.
    if (state === "speaking") return this.touch();
    if (state !== "listening") return;
    const quiet = performance.now() - this.lastActivity;
    if (quiet >= IDLE_TIMEOUT_MS) this.end("inactive");
    else if (quiet >= IDLE_TIMEOUT_MS - IDLE_WARNING_MS && !idleWarning) this.set({ idleWarning: true });
  }

  /* -- traffic -- */

  private send(message: object) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(message));
  }

  /** After a second or more without audio the API expects to be told, so it can flush what it has. */
  private pauseStream() {
    if (this.streamPaused) return;
    this.streamPaused = true;
    this.send({ realtimeInput: { audioStreamEnd: true } });
  }

  private onCapture(id: number, message: { type: string; rate?: number; pcm?: ArrayBuffer; level?: number }) {
    if (id !== this.call) return;
    if (message.type === "rate" && message.rate) {
      this.inputRate = message.rate;
      return;
    }
    if (message.type !== "chunk" || !message.pcm || this.snapshot.muted) return;
    const level = message.level ?? 0;
    this.level.input = Math.min(1, level * 4);

    // A few loud chunks in a row is the visitor talking.
    this.loudChunks = level >= SPEECH_LEVEL ? this.loudChunks + 1 : 0;
    if (this.loudChunks >= SPEECH_CHUNKS) this.touch();

    const ws = this.ws;
    if (!ws || ws.readyState !== WebSocket.OPEN || ws.bufferedAmount > MAX_BUFFERED_BYTES) return;
    this.streamPaused = false;
    ws.send(
      JSON.stringify({
        realtimeInput: {
          audio: { data: toBase64(new Uint8Array(message.pcm)), mimeType: `audio/pcm;rate=${this.inputRate}` },
        },
      }),
    );
  }

  private onServer(message: ServerMessage) {
    const content = message.serverContent;
    if (content?.interrupted) {
      // The visitor started talking: drop whatever is still queued to play.
      this.player?.port.postMessage({ type: "clear" });
      this.touch();
    }
    for (const part of content?.modelTurn?.parts ?? []) {
      const audio = part.inlineData;
      if (!audio?.data || !audio.mimeType?.startsWith("audio/pcm")) continue;
      const pcm = fromBase64(audio.data).buffer;
      this.player?.port.postMessage({ type: "push", pcm }, [pcm]);
    }
    if (message.goAway) {
      // The API is about to close this connection (its own time limit).
      this.end("time-limit");
    }
  }

  private onPlayer(id: number, message: { type: string; value?: number | boolean }) {
    if (id !== this.call) return;
    if (message.type === "level") {
      this.level.output = Math.min(1, Number(message.value ?? 0) * 4);
    } else if (message.type === "playing") {
      const { state } = this.snapshot;
      if (state === "listening" || state === "speaking") {
        this.touch();
        this.set({ state: message.value ? "speaking" : "listening" });
      }
    }
  }

  /* -- endings -- */

  private fail(problem: CallProblem, retryAt: number | null = null) {
    this.teardown();
    this.set({ ...IDLE, state: "error", problem, retryAt });
  }

  /** Releases everything the session holds: socket, microphone, audio graph, timers, listeners. */
  private teardown() {
    this.call++;
    for (const dispose of this.disposers.splice(0)) {
      try {
        dispose();
      } catch {
        /* already gone */
      }
    }

    const ws = this.ws;
    this.ws = null;
    if (ws) {
      ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null;
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) ws.close(1000, "session ended");
    }

    for (const track of this.stream?.getTracks() ?? []) track.stop();
    this.stream = null;

    for (const node of [this.capture, this.player]) {
      if (!node) continue;
      node.port.onmessage = null;
      node.disconnect();
    }
    this.capture = this.player = null;

    for (const ctx of [this.micCtx, this.outCtx]) {
      if (ctx && ctx.state !== "closed") void ctx.close().catch(() => {});
    }
    this.micCtx = this.outCtx = null;

    this.inputRate = INPUT_SAMPLE_RATE;
    this.streamPaused = false;
    this.loudChunks = 0;
    this.level = { input: 0, output: 0 };
  }
}
