/* global AudioWorkletProcessor, registerProcessor, sampleRate */
/**
 * Microphone capture for the voice assistant. Runs on the audio thread:
 * takes the mic at the device's own rate, brings it down to the Live API's
 * 16 kHz (averaging the samples that fall in each output step, a simple
 * low-pass so the downsampling does not alias), converts it to 16-bit PCM
 * and posts it in short chunks with their loudness for the level meter.
 *
 * A device that already runs at 16 kHz or below is sent as it is, at its
 * own rate; the API accepts the rate named in the chunk's MIME type.
 */
class CaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const { targetRate = 16000, chunkMs = 40 } = options.processorOptions || {};
    this.outRate = sampleRate > targetRate ? targetRate : sampleRate;
    this.step = sampleRate / this.outRate; // input samples per output sample
    this.size = Math.max(64, Math.round((this.outRate * chunkMs) / 1000));
    this.chunk = new Int16Array(this.size);
    this.filled = 0;
    this.phase = 0;
    this.sum = 0;
    this.count = 0;
    this.energy = 0;
    this.port.postMessage({ type: "rate", rate: this.outRate });
  }

  emit(value) {
    const v = value > 1 ? 1 : value < -1 ? -1 : value;
    this.chunk[this.filled++] = v < 0 ? v * 0x8000 : v * 0x7fff;
    this.energy += v * v;
    if (this.filled === this.size) {
      const level = Math.sqrt(this.energy / this.size);
      const pcm = this.chunk.buffer;
      this.port.postMessage({ type: "chunk", pcm, level }, [pcm]);
      this.chunk = new Int16Array(this.size);
      this.filled = 0;
      this.energy = 0;
    }
  }

  process(inputs) {
    const channel = inputs[0] && inputs[0][0];
    if (!channel) return true;
    for (let i = 0; i < channel.length; i++) {
      this.sum += channel[i];
      this.count++;
      this.phase += 1;
      if (this.phase >= this.step) {
        this.phase -= this.step;
        this.emit(this.sum / this.count);
        this.sum = 0;
        this.count = 0;
      }
    }
    return true;
  }
}

registerProcessor("sacred-voice-capture", CaptureProcessor);
