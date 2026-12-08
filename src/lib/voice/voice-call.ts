import {
  CALL_CONNECTED_CUE,
  INPUT_SAMPLE_RATE,
  MAX_CALL_MS,
  OUTPUT_SAMPLE_RATE,
  VOICE_SESSION_PATH,
  type VoiceSessionGrant,
} from "./protocol";

/**
 * One voice call with the Gemini Live API, in the browser, over a
 * WebSocket the browser opens itself with a single-use pass from
 * /api/voice/session (the API key stays on the server).
 *
 *   mic → capture worklet (16 kHz PCM) → WebSocket → Live API
 *   Live API → WebSocket → player worklet (24 kHz PCM) → speakers
 *
 * Barge-in: the API listens for speech while it talks; when the caller
 * starts speaking it stops generating and sends `interrupted`, and the
 * player drops everything queued at once.
 *
 * The class knows nothing about React: the widget subscribes to its
 * snapshot (useSyncExternalStore) and reads its levels each frame.
 */

export type CallState = "idle" | "connecting" | "listening" | "speaking" | "error";

/** Why a call could not start or did not last. */
export type CallProblem =
  | "unsupported"
  | "insecure"
  | "mic-denied"
  | "mic-missing"
  | "mic-busy"
  | "mic-lost"
  | "unavailable"
  | "rate-limited"
  | "connect-failed"
  | "connection-lost";

/** Why a call that went fine came to an end without the caller ending it. */
export type CallNotice = "time-limit";

export type CallSnapshot = {
  state: CallState;
  muted: boolean;
  problem: CallProblem | null;
  notice: CallNotice | null;
};

const IDLE: CallSnapshot = { state: "idle", muted: false, problem: null, notice: null };

const CONNECT_TIMEOUT_MS = 12_000;
const CHUNK_MS = 40;
/** Past this much unsent data the network is not keeping up; drop mic chunks rather than lag. */
const MAX_BUFFERED_BYTES = 256 * 1024;

class CallError extends Error {
  constructor(readonly problem: CallProblem) {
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
  if (res.status === 503) throw new CallError("unavailable");
  if (res.status === 429) throw new CallError("rate-limited");
  if (!res.ok) throw new CallError("connect-failed");
  return (await res.json()) as VoiceSessionGrant;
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

  /** Bumped on every start and teardown; async steps from an older call see the change and stop. */
  private call = 0;
  private ws: WebSocket | null = null;
  private stream: MediaStream | null = null;
  private micCtx: AudioContext | null = null;
  private outCtx: AudioContext | null = null;
  private capture: AudioWorkletNode | null = null;
  private player: AudioWorkletNode | null = null;
  private inputRate = INPUT_SAMPLE_RATE;
  private streamPaused = false;
  private disposers: (() => void)[] = [];

  /* -- store interface (useSyncExternalStore) -- */

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.snapshot;

  /** Current loudness, 0–1, of the caller's mic and of the assistant's voice. */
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

  /** Call from the click (or key press) that starts the call: audio can only be unlocked inside one. */
  start() {
    if (this.active) return;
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

    this.connect(id).catch((error: unknown) => {
      if (id !== this.call) return;
      if (!(error instanceof CallError)) console.error("[voice] call failed to start:", error);
      this.fail(error instanceof CallError ? error.problem : "connect-failed");
    });
  }

  /** Hang up. Safe to call at any point, including while connecting. */
  end(notice: CallNotice | null = null) {
    this.teardown();
    this.set({ ...IDLE, notice });
  }

  /** Clear an error or notice without starting a call. */
  reset() {
    if (!this.active) this.set(IDLE);
  }

  setMuted(muted: boolean) {
    if (!this.active || muted === this.snapshot.muted) return;
    for (const track of this.stream?.getAudioTracks() ?? []) track.enabled = !muted;
    if (muted) {
      this.level.input = 0;
      this.pauseStream();
    }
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

    // Everything that can end the call from outside.
    const onOffline = () => live() && this.fail("connection-lost");
    const onPageHide = () => live() && this.end();
    const onTrackEnded = () => live() && this.fail("mic-lost");
    const track = stream.getAudioTracks()[0];
    window.addEventListener("offline", onOffline);
    window.addEventListener("pagehide", onPageHide);
    track?.addEventListener("ended", onTrackEnded);
    const limit = window.setTimeout(() => live() && this.end("time-limit"), MAX_CALL_MS);
    this.disposers.push(() => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("pagehide", onPageHide);
      track?.removeEventListener("ended", onTrackEnded);
      window.clearTimeout(limit);
    });

    // Ask the assistant to open the conversation.
    this.send({ realtimeInput: { text: CALL_CONNECTED_CUE } });
    this.set({ state: "listening" });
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
        if (!ready) {
          window.clearTimeout(timeout);
          reject(new CallError("connect-failed"));
        } else {
          this.fail("connection-lost");
        }
      };
    });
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
    this.level.input = Math.min(1, (message.level ?? 0) * 4);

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
      // The caller started talking: drop whatever is still queued to play.
      this.player?.port.postMessage({ type: "clear" });
    }
    for (const part of content?.modelTurn?.parts ?? []) {
      const audio = part.inlineData;
      if (!audio?.data || !audio.mimeType?.startsWith("audio/pcm")) continue;
      const pcm = fromBase64(audio.data).buffer;
      this.player?.port.postMessage({ type: "push", pcm }, [pcm]);
    }
    if (message.goAway) {
      // The API is about to close this connection (its time limit).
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
        this.set({ state: message.value ? "speaking" : "listening" });
      }
    }
  }

  /* -- endings -- */

  private fail(problem: CallProblem) {
    this.teardown();
    this.set({ ...IDLE, state: "error", problem });
  }

  /** Releases everything the call holds: socket, microphone, audio graph, timers, listeners. */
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
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) ws.close(1000, "call ended");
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
    this.level = { input: 0, output: 0 };
  }
}
