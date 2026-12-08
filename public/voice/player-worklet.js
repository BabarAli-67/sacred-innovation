/* global AudioWorkletProcessor, registerProcessor, sampleRate */
/**
 * Playback for the voice assistant. Runs on the audio thread in a context
 * at the Live API's output rate (24 kHz): queues the 16-bit PCM chunks as
 * they stream in and plays them back to back, with no gaps between chunks.
 *
 * - "push" adds a chunk; "clear" drops everything queued at once (the
 *   caller interrupted), so playback stops within one render quantum.
 * - A short pre-roll is buffered before speech starts, so network jitter
 *   between the first chunks does not crackle.
 * - Posts "playing" true/false when speech starts and stops (with a short
 *   hold so the gaps between sentences don't flicker), and the output
 *   loudness for the level meter.
 */
const PREROLL_S = 0.08;
const PREROLL_WAIT_S = 0.15;
const HOLD_S = 0.35;
const LEVEL_EVERY_S = 0.05;

class PlayerProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.queue = [];
    this.queued = 0;
    this.head = null;
    this.offset = 0;
    this.started = false;
    this.waited = 0;
    this.silent = 0;
    this.playing = false;
    this.energy = 0;
    this.measured = 0;
    this.port.onmessage = (event) => {
      const message = event.data;
      if (message.type === "push") {
        const chunk = new Int16Array(message.pcm);
        if (chunk.length) {
          this.queue.push(chunk);
          this.queued += chunk.length;
        }
      } else if (message.type === "clear") {
        this.queue = [];
        this.queued = 0;
        this.head = null;
        this.offset = 0;
        this.started = false;
        this.waited = 0;
        this.setPlaying(false);
      }
    };
  }

  setPlaying(on) {
    if (on === this.playing) return;
    this.playing = on;
    this.silent = 0;
    this.port.postMessage({ type: "playing", value: on });
  }

  process(_inputs, outputs) {
    const out = outputs[0][0];
    const frames = out.length;
    let written = 0;

    if (!this.started && this.queued > 0) {
      this.waited += frames / sampleRate;
      if (this.queued >= PREROLL_S * sampleRate || this.waited >= PREROLL_WAIT_S) this.started = true;
    }

    if (this.started) {
      while (written < frames) {
        if (!this.head) {
          this.head = this.queue.shift() || null;
          this.offset = 0;
          if (!this.head) break;
        }
        const n = Math.min(frames - written, this.head.length - this.offset);
        for (let k = 0; k < n; k++) {
          const v = this.head[this.offset + k] / 32768;
          out[written + k] = v;
          this.energy += v * v;
        }
        written += n;
        this.offset += n;
        this.queued -= n;
        if (this.offset >= this.head.length) this.head = null;
      }
    }
    for (let i = written; i < frames; i++) out[i] = 0;

    if (written > 0) {
      this.setPlaying(true);
      this.silent = 0;
    } else if (this.playing) {
      this.silent += frames / sampleRate;
      if (this.silent >= HOLD_S) {
        this.started = false;
        this.waited = 0;
        this.setPlaying(false);
      }
    } else if (this.queued === 0) {
      this.started = false;
      this.waited = 0;
    }

    this.measured += frames;
    if (this.measured >= LEVEL_EVERY_S * sampleRate) {
      this.port.postMessage({ type: "level", value: Math.sqrt(this.energy / this.measured) });
      this.energy = 0;
      this.measured = 0;
    }
    return true;
  }
}

registerProcessor("sacred-voice-player", PlayerProcessor);
