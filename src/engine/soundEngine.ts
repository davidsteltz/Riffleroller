/**
 * Procedural Web Audio synthesizer for tactile playing cards and polyhedral dice.
 * Zero external MP3 dependencies — crisp, stereophonic, low-latency synthesis.
 */

class TactileSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;
  private volume = 0.75;
  private lastRiffleTickMs = 0;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.25);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.55) * 0.7;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public configure(enabled: boolean, volume: number) {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
  }

  /** Individual card leaf snapping off a thumb during a riffle interleave */
  public playRiffleTick(side: 'left' | 'right', progress = 0.5) {
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (perfNow - this.lastRiffleTickMs < 16) return;
    this.lastRiffleTickMs = perfNow;

    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    // Subtle natural pitch progression as the packet bends and thins
    const baseFreq = side === 'left' ? 1850 : 2150;
    filter.frequency.setValueAtTime(baseFreq + progress * 650 + (Math.random() - 0.5) * 260, now);
    filter.Q.setValueAtTime(2.6, now);

    const gain = ctx.createGain();
    const peak = 0.24 * this.volume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.0025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.setValueAtTime(side === 'left' ? -0.32 : 0.32, now);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
    }

    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
      panner?.disconnect();
    };
    src.start(now, Math.random() * 0.12, 0.025);
  }

  /** Soft linen friction when splitting the deck into two packets */
  public playDeckSplit() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + 0.09);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12 * this.volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now, 0, 0.12);
  }

  /** Satisfying papery spring & felt thump when bridging/squaring a shuffled deck */
  public playBridgeSpring() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    // Quick cascading flutter burst
    for (let i = 0; i < 6; i++) {
      const offset = i * 0.014;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1500 + i * 240, now + offset);
      filter.Q.setValueAtTime(2.2, now + offset);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(0.15 * this.volume, now + offset + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.024);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now + offset, Math.random() * 0.1, 0.03);
    }

    // Soft baize table thump
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, now + 0.07);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.16);
    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, now + 0.07);
    thumpGain.gain.linearRampToValueAtTime(0.2 * this.volume, now + 0.08);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(thumpGain);
    thumpGain.connect(ctx.destination);
    osc.start(now + 0.07);
    osc.stop(now + 0.19);
  }

  /** Crisp glide when dealing a card onto the felt */
  public playCardDeal() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1250, now);
    filter.frequency.exponentialRampToValueAtTime(2500, now + 0.085);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.18 * this.volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now, Math.random() * 0.08, 0.12);
  }

  /** Snappy paper flick when turning a card over */
  public playCardFlip() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1750, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16 * this.volume, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now, Math.random() * 0.05, 0.055);
  }

  /** Resonant resin/ivory clack inside the leather cup while shaking */
  public playDiceRattle(intensity = 0.6) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const taps = intensity > 0.65 ? 3 : 2;
    for (let i = 0; i < taps; i++) {
      const offset = i * (0.018 + Math.random() * 0.016);
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const pitch = 780 + Math.random() * 980;
      osc.frequency.setValueAtTime(pitch, now + offset);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.48, now + offset + 0.022);

      const gain = ctx.createGain();
      const peak = (0.09 + intensity * 0.14) * this.volume;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(peak, now + offset + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.028);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.032);
    }
  }

  /** Realistic decaying clatter & felt bounces when dice are cast across the table */
  public playDiceCast(dieCount: number, energy = 0.7) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bounces = Math.min(12, Math.max(4, dieCount * 2 + Math.round(energy * 3)));

    for (let i = 0; i < bounces; i++) {
      const decay = 1 - i / (bounces + 1);
      const offset = i * 0.042 + (i * i) * 0.004 + Math.random() * 0.015;
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      const basePitch = 520 + Math.random() * 920;
      osc.frequency.setValueAtTime(basePitch, now + offset);
      osc.frequency.exponentialRampToValueAtTime(basePitch * 0.4, now + offset + 0.03);

      const gain = ctx.createGain();
      const peak = (0.18 * decay * (0.65 + energy * 0.35)) * this.volume;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(peak, now + offset + 0.0025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.036);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.04);
    }
  }
}

export const soundEngine = new TactileSoundEngine();
