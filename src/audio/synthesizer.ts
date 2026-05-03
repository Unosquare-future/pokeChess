export class AudioSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  private ensureContext(): void {
    if (this.ctx && this.masterGain) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.5;
    this.masterGain.connect(this.ctx.destination);
  }

  private createOsc(type: OscillatorType, frequency: number, atTime: number): OscillatorNode | null {
    if (!this.ctx) return null;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, atTime);
    return osc;
  }

  private connectWithEnvelope(
    source: AudioNode,
    start: number,
    duration: number,
    peak = 0.2,
    release = 0.02
  ): GainNode | null {
    if (!this.ctx || !this.masterGain) return null;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.01);
    const releaseStart = Math.max(start + 0.01, start + duration - release);
    gain.gain.setValueAtTime(peak, releaseStart);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(gain);
    gain.connect(this.masterGain);
    return gain;
  }

  selectionBlip(): void {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.createOsc('square', 440, now);
    if (!osc) return;
    this.connectWithEnvelope(osc, now, 0.05, 0.12, 0.015);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  moveThunk(): void {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.createOsc('triangle', 220, now);
    if (!osc) return;
    osc.frequency.linearRampToValueAtTime(110, now + 0.1);
    this.connectWithEnvelope(osc, now, 0.1, 0.18, 0.02);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  captureEngage(): void {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.0, 523.25];
    const step = 0.075;
    notes.forEach((freq, i) => {
      const t = now + i * step;
      const osc = this.createOsc('square', freq, t);
      if (!osc) return;
      this.connectWithEnvelope(osc, t, 0.12, 0.12, 0.02);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  attackHit(): void {
    this.ensureContext();
    if (!this.ctx || !this.masterGain) return;

    const now = this.ctx.currentTime;
    const duration = 0.15;
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(6000, now);
    filter.frequency.exponentialRampToValueAtTime(400, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    src.start(now);
    src.stop(now + duration);
  }

  faintSound(): void {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const duration = 0.6;
    const osc = this.createOsc('sawtooth', 520, now);
    if (!osc) return;
    osc.frequency.exponentialRampToValueAtTime(90, now + duration);
    this.connectWithEnvelope(osc, now, duration, 0.14, 0.08);
    osc.start(now);
    osc.stop(now + duration);
  }

  checkmateSting(): void {
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const notes = [440.0, 392.0, 349.23, 329.63];
    const noteDuration = 0.3;

    notes.forEach((freq, i) => {
      const t = now + i * noteDuration;
      const osc = this.createOsc('square', freq, t);
      if (!osc) return;
      this.connectWithEnvelope(osc, t, noteDuration, 0.14, 0.04);
      osc.start(t);
      osc.stop(t + noteDuration);
    });
  }

  setVolume(v: number): void {
    const clamped = Math.min(1, Math.max(0, v));
    this.ensureContext();
    if (!this.masterGain || !this.ctx) return;
    this.masterGain.gain.setValueAtTime(clamped, this.ctx.currentTime);
  }
}

export const audioSynth = new AudioSynth();
