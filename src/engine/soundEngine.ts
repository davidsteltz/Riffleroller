/**
 * High-resolution Stereo Binaural ASMR Web Audio Synthesizer for Riffleroller.
 * Zero external audio files — runs at native hardware sample rate (44.1 / 48 / 96 kHz)
 * with true Interaural Time Delay (ITD), Head-Shadow ILD filtering, close-mic
 * walnut-and-baize early reflections, and material-aware modal physical synthesis.
 */

export type DiceAcousticMaterial = 'mixed' | 'ivory' | 'brass' | 'obsidian';
export type TableAcousticSurface = 'baize' | 'velvet' | 'leather' | 'wood' | 'stone';
export type DeckAcousticStock = 'standard' | 'euchre' | 'spanish' | 'tarot';

export interface DeckAcousticProfile {
  /** Multiplier for cardstock edge-snap and linen friction frequency */
  snapFreqMult: number;
  /** Multiplier for parchment flex / landing thud pitch */
  bodyFreqMult: number;
  /** Multiplier for settle thump weight */
  thumpGainMult: number;
  /** Multiplier for crisp tail decay duration */
  decayMult: number;
  /** Multiplier for high-frequency linen air sheen */
  airMult: number;
}

export interface SurfaceAcousticProfile {
  /** Low-end tabletop body thump center frequency (Hz) */
  thumpFreqHz: number;
  /** Thump gain multiplier */
  thumpGainMult: number;
  /** Thump decay tail (seconds) */
  thumpDecaySec: number;
  /** Low-pass damping cutoff (Hz) simulating cloth absorption */
  tableCutoffHz: number;
  /** Parlor early-reflection wet send multiplier */
  wetMixMult: number;
  /** Softness of card slides/flips on this surface */
  slideFreqHz: number;
}

export interface BinauralParams {
  pan: number;
  leftDelaySec: number;
  rightDelaySec: number;
  leftGain: number;
  rightGain: number;
  leftCutoffHz: number;
  rightCutoffHz: number;
}

export interface MaterialAcousticProfile {
  /** Primary modal body frequency range (Hz) */
  baseFreqMin: number;
  baseFreqMax: number;
  /** Inharmonic overtone ratios characteristic of the material */
  partials: readonly [number, number, number];
  /** Partial amplitude weights */
  partialWeights: readonly [number, number, number];
  /** Modal ring decay duration (seconds) */
  decaySec: number;
  /** Contact click center frequency (Hz) */
  clickFreqHz: number;
  /** Felt thump weight (0..1) */
  thumpWeight: number;
}

/**
 * Pure binaural spatial math: computes subtle headphone-realistic Interaural Time Delay
 * (up to 0.46ms), equal-power stereo gain, and far-ear head-shadow low-pass cutoff.
 */
export function computeBinauralParams(rawPan: number): BinauralParams {
  const pan = Math.max(-1, Math.min(1, Number.isFinite(rawPan) ? rawPan : 0));
  const absPan = Math.abs(pan);

  // Max human close-field ITD ~0.46ms for comfortable tabletop width
  const itdSec = absPan * 0.00046;
  const leftDelaySec = pan > 0 ? itdSec : 0;
  const rightDelaySec = pan < 0 ? itdSec : 0;

  // Equal-power stereo law blended gently so close-mic tabletop never sounds unnaturally hard-panned
  const theta = ((pan * 0.88 + 1) * Math.PI) / 4;
  const leftGain = Math.cos(theta);
  const rightGain = Math.sin(theta);

  // Subtle pinna/head-shadow high-frequency rolloff on the contralateral ear (18kHz -> 4.6kHz)
  const farCutoff = Math.round(18000 - absPan * 13400);
  const leftCutoffHz = pan > 0 ? farCutoff : 18000;
  const rightCutoffHz = pan < 0 ? farCutoff : 18000;

  return {
    pan,
    leftDelaySec,
    rightDelaySec,
    leftGain,
    rightGain,
    leftCutoffHz,
    rightCutoffHz,
  };
}

/**
 * Pure modal physical acoustic profiles for each dice material finish.
 */
export function getMaterialAcousticProfile(material: DiceAcousticMaterial = 'mixed'): MaterialAcousticProfile {
  switch (material) {
    case 'brass':
      return {
        baseFreqMin: 1560,
        baseFreqMax: 2240,
        partials: [1, 1.72, 2.78],
        partialWeights: [0.64, 0.36, 0.24],
        decaySec: 0.08,
        clickFreqHz: 4750,
        thumpWeight: 0.88,
      };
    case 'ivory':
      return {
        baseFreqMin: 1060,
        baseFreqMax: 1520,
        partials: [1, 1.94, 3.06],
        partialWeights: [0.72, 0.24, 0.09],
        decaySec: 0.022,
        clickFreqHz: 3250,
        thumpWeight: 0.56,
      };
    case 'obsidian':
      return {
        baseFreqMin: 1860,
        baseFreqMax: 2680,
        partials: [1, 2.26, 3.74],
        partialWeights: [0.58, 0.34, 0.22],
        decaySec: 0.036,
        clickFreqHz: 5900,
        thumpWeight: 0.54,
      };
    default:
      // Classic jewel resin & ivory mix
      return {
        baseFreqMin: 1020,
        baseFreqMax: 1780,
        partials: [1, 1.84, 2.96],
        partialWeights: [0.66, 0.28, 0.12],
        decaySec: 0.032,
        clickFreqHz: 3900,
        thumpWeight: 0.64,
      };
  }
}

/**
 * Pure acoustic surface response for the three parlor materials:
 * - Baize: warm classic wool felt thud
 * - Velvet: hushed, plush, ultra-dampened whisper
 * - Leather: taut, slightly brighter drum-like hide slap
 */
export function getSurfaceAcousticProfile(
  surface: TableAcousticSurface = 'baize'
): SurfaceAcousticProfile {
  switch (surface) {
    case 'velvet':
      return {
        thumpFreqHz: 96,
        thumpGainMult: 0.64,
        thumpDecaySec: 0.036,
        tableCutoffHz: 4200,
        wetMixMult: 0.62,
        slideFreqHz: 1180,
      };
    case 'leather':
      return {
        thumpFreqHz: 172,
        thumpGainMult: 1.28,
        thumpDecaySec: 0.044,
        tableCutoffHz: 11400,
        wetMixMult: 1.22,
        slideFreqHz: 2150,
      };
    case 'wood':
      return {
        thumpFreqHz: 218,
        thumpGainMult: 1.18,
        thumpDecaySec: 0.048,
        tableCutoffHz: 12600,
        wetMixMult: 1.14,
        slideFreqHz: 2420,
      };
    case 'stone':
      return {
        thumpFreqHz: 268,
        thumpGainMult: 1.08,
        thumpDecaySec: 0.034,
        tableCutoffHz: 15200,
        wetMixMult: 1.28,
        slideFreqHz: 2780,
      };
    default:
      return {
        thumpFreqHz: 126,
        thumpGainMult: 1.0,
        thumpDecaySec: 0.056,
        tableCutoffHz: 7000,
        wetMixMult: 0.96,
        slideFreqHz: 1580,
      };
  }
}

/**
 * Pure acoustic stock profiles for each Riffleroller deck edition:
 * - Standard 52: balanced classic casino linen
 * - Euchre 24: brisk, crisp parlor linen snap
 * - Spanish 48: slightly warmer, dry Iberian card stock
 * - Tarot 78: heavier rag-paper folio weight and deeper settle thud
 */
export function getDeckAcousticProfile(
  stock: DeckAcousticStock = 'standard'
): DeckAcousticProfile {
  switch (stock) {
    case 'tarot':
      return {
        snapFreqMult: 0.82,
        bodyFreqMult: 0.84,
        thumpGainMult: 1.24,
        decayMult: 1.18,
        airMult: 0.86,
      };
    case 'euchre':
      return {
        snapFreqMult: 1.12,
        bodyFreqMult: 1.09,
        thumpGainMult: 0.92,
        decayMult: 0.88,
        airMult: 1.08,
      };
    case 'spanish':
      return {
        snapFreqMult: 0.94,
        bodyFreqMult: 1.04,
        thumpGainMult: 1.06,
        decayMult: 0.96,
        airMult: 0.92,
      };
    default:
      return {
        snapFreqMult: 1.0,
        bodyFreqMult: 1.0,
        thumpGainMult: 1.0,
        decayMult: 1.0,
        airMult: 1.0,
      };
  }
}

/**
 * Computes randomized ±4–7% organic micro-pitch factor (0.935..1.065)
 * so repeated card deals, slides, flips, bone clacks, and die bounces never sound robotic.
 */
export function computeMicroPitchFactor(
  rng: () => number = Math.random,
  spread = 0.06
): number {
  const clampedSpread = Math.max(0.04, Math.min(0.07, spread));
  const u = Math.max(0, Math.min(1, rng()));
  return Number((1 + (u * 2 - 1) * clampedSpread).toFixed(4));
}

/**
 * Scales tactile contact gain smoothly with gesture velocity (clamped to safe parlor dynamics).
 */
export function computeVelocityGainScale(
  velocity = 0.75,
  minScale = 0.55,
  maxScale = 1.18
): number {
  const v = Number.isFinite(velocity) ? Math.max(0.15, Math.min(1.2, velocity)) : 0.75;
  return Number((minScale + (maxScale - minScale) * Math.min(1, v)).toFixed(4));
}

/**
 * Pure surface warmth multiplier for cards (crisper mid-high snap on leather,
 * softer low-passed brush on baize & velvet).
 */
export function getSurfaceCardFilterMultiplier(surface: TableAcousticSurface = 'baize'): {
  cutoffMult: number;
  airMult: number;
  slideBaseHz: number;
} {
  switch (surface) {
    case 'leather':
      return { cutoffMult: 1.24, airMult: 1.14, slideBaseHz: 2050 };
    case 'velvet':
      return { cutoffMult: 0.74, airMult: 0.72, slideBaseHz: 1120 };
    case 'wood':
      return { cutoffMult: 1.32, airMult: 1.18, slideBaseHz: 2340 };
    case 'stone':
      return { cutoffMult: 1.44, airMult: 1.24, slideBaseHz: 2680 };
    default:
      return { cutoffMult: 0.92, airMult: 0.9, slideBaseHz: 1480 };
  }
}

class TactileSoundEngine {
  private ctx: AudioContext | null = null;
  private dryBus: GainNode | null = null;
  private wetSend: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private masterGain: GainNode | null = null;

  /** 2-second native-rate 2-channel decorrelated silk/linen pink noise */
  private linenNoiseBuffer: AudioBuffer | null = null;
  /** 1-second native-rate 2-channel crisp transient micro-velvet noise */
  private crispNoiseBuffer: AudioBuffer | null = null;

  private enabled = false;
  private volume = 0.75;
  private surface: TableAcousticSurface = 'baize';
  private deckStock: DeckAcousticStock = 'standard';
  private lastRiffleTickMs = 0;

  /** Updates the active tabletop acoustic surface (baize wool, velvet plush, or leather hide). */
  public setSurface(surface: TableAcousticSurface) {
    this.surface = surface;
    if (this.ctx && this.wetSend) {
      const profile = getSurfaceAcousticProfile(surface);
      this.wetSend.gain.setTargetAtTime(0.22 * profile.wetMixMult, this.ctx.currentTime, 0.04);
    }
  }

  /** Updates the active card stock patina (Standard, Euchre, Spanish, or Tarot). */
  public setDeckStock(stock: DeckAcousticStock) {
    this.deckStock = stock;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx({ latencyHint: 'interactive' });
      this.initMasteringGraph(this.ctx);
      this.initHighResBuffers(this.ctx);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.015);
    }

    return this.ctx;
  }

  /**
   * Builds a warm close-mic parlor mastering chain:
   * - Clean sub-42Hz rumble filter
   * - Silky +2.4dB ASMR presence/air shelf at 6.2kHz
   * - Procedural stereo binaural close-tabletop room impulse (wood & baize felt early reflections)
   * - Soft-knee DynamicsCompressor limiter so dense riffles/casts never clip
   */
  private initMasteringGraph(ctx: AudioContext) {
    const dryBus = ctx.createGain();
    dryBus.gain.value = 1.0;

    const wetSend = ctx.createGain();
    wetSend.gain.value = 0.22;

    const convolver = ctx.createConvolver();
    convolver.buffer = this.buildParlorImpulseResponse(ctx);

    const rumbleCut = ctx.createBiquadFilter();
    rumbleCut.type = 'highpass';
    rumbleCut.frequency.value = 42;
    rumbleCut.Q.value = 0.7;

    const airShelf = ctx.createBiquadFilter();
    airShelf.type = 'highshelf';
    airShelf.frequency.value = 6200;
    airShelf.gain.value = 2.4;

    const warmBody = ctx.createBiquadFilter();
    warmBody.type = 'peaking';
    warmBody.frequency.value = 210;
    warmBody.Q.value = 0.9;
    warmBody.gain.value = 1.6;

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -7;
    limiter.knee.value = 12;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.0025;
    limiter.release.value = 0.08;

    const masterGain = ctx.createGain();
    masterGain.gain.value = this.volume;

    dryBus.connect(rumbleCut);
    wetSend.connect(convolver);
    convolver.connect(rumbleCut);

    rumbleCut.connect(warmBody);
    warmBody.connect(airShelf);
    airShelf.connect(limiter);
    limiter.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.dryBus = dryBus;
    this.wetSend = wetSend;
    this.convolver = convolver;
    this.masterGain = masterGain;
  }

  /**
   * Generates a decorrelated stereo close-mic tabletop impulse response (~240ms)
   * capturing asymmetric walnut-rail early reflections and plush baize felt absorption.
   */
  private buildParlorImpulseResponse(ctx: AudioContext): AudioBuffer {
    const sr = ctx.sampleRate;
    const durationSec = 0.24;
    const length = Math.floor(sr * durationSec);
    const ir = ctx.createBuffer(2, length, sr);

    const earlyTapsL: Array<[number, number]> = [
      [0.0016, 0.42],
      [0.0038, 0.28],
      [0.0067, 0.19],
      [0.0112, 0.13],
      [0.0168, 0.08],
    ];
    const earlyTapsR: Array<[number, number]> = [
      [0.0021, 0.4],
      [0.0044, 0.26],
      [0.0075, 0.18],
      [0.0124, 0.12],
      [0.0181, 0.075],
    ];

    for (let ch = 0; ch < 2; ch++) {
      const data = ir.getChannelData(ch);
      const taps = ch === 0 ? earlyTapsL : earlyTapsR;
      let lp = 0;

      // Smooth warm baize diffuse tail
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, 3.4) * 0.22;
        const white = Math.random() * 2 - 1;
        // Progressive felt absorption damping (higher frequencies decay faster)
        const alpha = 0.16 * (1 - t * 0.65) + 0.04;
        lp += alpha * (white - lp);
        data[i] = lp * env;
      }

      // Inject crisp close-tabletop walnut rail early reflections
      for (const [delaySec, amp] of taps) {
        const idx = Math.floor(delaySec * sr);
        if (idx > 1 && idx < length - 2) {
          data[idx - 1] += amp * 0.25;
          data[idx] += amp;
          data[idx + 1] += amp * 0.35;
        }
      }
    }

    return ir;
  }

  /**
   * Builds long, decorrelated 2-channel noise textures at native hardware sample rate
   * so card linen friction and felt brushes never exhibit audible loops or metallic phasing.
   */
  private initHighResBuffers(ctx: AudioContext) {
    const sr = ctx.sampleRate;

    // 2.0s stereo Paul Kellet pink-silk linen buffer
    const linenLen = Math.floor(sr * 2.0);
    const linen = ctx.createBuffer(2, linenLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = linen.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      let b3 = 0;
      let b4 = 0;
      let b5 = 0;
      let b6 = 0;
      for (let i = 0; i < linenLen; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.14;
        b6 = white * 0.115926;
        // Blend subtle fine-weave air detail for crisp ASMR texture
        data[i] = Math.max(-1, Math.min(1, pink * 0.78 + white * 0.22));
      }
    }
    this.linenNoiseBuffer = linen;

    // 1.0s stereo ultra-crisp micro-transient buffer
    const crispLen = Math.floor(sr * 1.0);
    const crisp = ctx.createBuffer(2, crispLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const data = crisp.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < crispLen; i++) {
        const white = Math.random() * 2 - 1;
        // Mild high-emphasis velvet grain
        data[i] = Math.max(-1, Math.min(1, white * 0.85 - prev * 0.28));
        prev = white;
      }
    }
    this.crispNoiseBuffer = crisp;
  }

  /**
   * Routes a voice node through a true binaural ITD + head-shadow ILD network
   * into both the direct stereo bus and the intimate parlor convolver.
   * Returns a cleanup callback to disconnect all nodes safely once the voice ends.
   */
  private routeBinaural(
    ctx: AudioContext,
    sourceOut: AudioNode,
    pan: number,
    wetAmount = 1.0
  ): () => void {
    const dryBus = this.dryBus ?? ctx.destination;
    const wetSend = this.wetSend;
    const bp = computeBinauralParams(pan);
    const now = ctx.currentTime;

    const merger = ctx.createChannelMerger(2);

    const delayL = ctx.createDelay(0.01);
    const delayR = ctx.createDelay(0.01);
    delayL.delayTime.setValueAtTime(bp.leftDelaySec, now);
    delayR.delayTime.setValueAtTime(bp.rightDelaySec, now);

    const filterL = ctx.createBiquadFilter();
    const filterR = ctx.createBiquadFilter();
    filterL.type = 'lowpass';
    filterR.type = 'lowpass';
    filterL.frequency.setValueAtTime(bp.leftCutoffHz, now);
    filterR.frequency.setValueAtTime(bp.rightCutoffHz, now);

    const gainL = ctx.createGain();
    const gainR = ctx.createGain();
    gainL.gain.setValueAtTime(bp.leftGain, now);
    gainR.gain.setValueAtTime(bp.rightGain, now);

    sourceOut.connect(delayL);
    sourceOut.connect(delayR);
    delayL.connect(filterL);
    delayR.connect(filterR);
    filterL.connect(gainL);
    filterR.connect(gainR);
    gainL.connect(merger, 0, 0);
    gainR.connect(merger, 0, 1);

    merger.connect(dryBus);

    let wetTap: GainNode | null = null;
    if (wetSend && wetAmount > 0.01) {
      wetTap = ctx.createGain();
      wetTap.gain.setValueAtTime(wetAmount, now);
      merger.connect(wetTap);
      wetTap.connect(wetSend);
    }

    return () => {
      try {
        sourceOut.disconnect();
        delayL.disconnect();
        delayR.disconnect();
        filterL.disconnect();
        filterR.disconnect();
        gainL.disconnect();
        gainR.disconnect();
        merger.disconnect();
        wetTap?.disconnect();
      } catch {
        // Already disconnected
      }
    };
  }

  public configure(enabled: boolean, volume: number) {
    this.enabled = enabled;
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? this.volume : 0, this.ctx.currentTime, 0.015);
    }
  }

  /**
   * Individual card leaf snapping off the left or right thumb during a riffle interleave.
   * Layered binaural cardstock: resonant linen edge snap + silky air micro-brush + paper body flex.
   */
  public playRiffleTick(side: 'left' | 'right', progress = 0.5) {
    const perfNow = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (perfNow - this.lastRiffleTickMs < 11) return;
    this.lastRiffleTickMs = perfNow;

    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer || !this.crispNoiseBuffer) return;

    const now = ctx.currentTime;
    const dp = getDeckAcousticProfile(this.deckStock);
    const basePan = side === 'left' ? -0.54 : 0.54;
    // Slight inward drift as cards interleave toward center + organic per-leaf micro-jitter
    const pan = basePan * (1 - progress * 0.24) + (Math.random() - 0.5) * 0.09;

    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, now);
    const cleanupBinaural = this.routeBinaural(ctx, voiceMix, pan, 0.72);

    // Layer 1: Crisp cardstock thumb-edge snap
    const snapSrc = ctx.createBufferSource();
    snapSrc.buffer = this.crispNoiseBuffer;
    const snapBp = ctx.createBiquadFilter();
    snapBp.type = 'bandpass';
    const baseFreq = (side === 'left' ? 2150 : 2420) * dp.snapFreqMult;
    snapBp.frequency.setValueAtTime(baseFreq + progress * 920 * dp.snapFreqMult + (Math.random() - 0.5) * 340, now);
    snapBp.Q.setValueAtTime(2.4, now);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.0001, now);
    snapGain.gain.linearRampToValueAtTime(0.28, now + 0.0018);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.017 * dp.decayMult);

    snapSrc.connect(snapBp);
    snapBp.connect(snapGain);
    snapGain.connect(voiceMix);

    // Layer 2: Silky ASMR air-cushion linen whisper tail
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = this.linenNoiseBuffer;
    const airHp = ctx.createBiquadFilter();
    airHp.type = 'bandpass';
    airHp.frequency.setValueAtTime((5800 + Math.random() * 1900) * dp.snapFreqMult, now);
    airHp.Q.setValueAtTime(1.1, now);

    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.0001, now);
    airGain.gain.linearRampToValueAtTime(0.11 * dp.airMult, now + 0.003);
    airGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028 * dp.decayMult);

    airSrc.connect(airHp);
    airHp.connect(airGain);
    airGain.connect(voiceMix);

    // Layer 3: Subtle card-flex body pop (gives parchment tactile thickness)
    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'sine';
    const bodyStart = (285 + progress * 75 + (Math.random() - 0.5) * 35) * dp.bodyFreqMult;
    bodyOsc.frequency.setValueAtTime(bodyStart, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(bodyStart * 0.48, now + 0.011 * dp.decayMult);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.linearRampToValueAtTime(0.065 * dp.thumpGainMult, now + 0.0015);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.013 * dp.decayMult);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(voiceMix);

    airSrc.onended = () => {
      try {
        snapSrc.disconnect();
        snapBp.disconnect();
        snapGain.disconnect();
        airSrc.disconnect();
        airHp.disconnect();
        airGain.disconnect();
        bodyOsc.disconnect();
        bodyGain.disconnect();
      } catch {
        // Ignore
      }
      cleanupBinaural();
    };

    snapSrc.start(now, Math.random() * 0.7, 0.022);
    airSrc.start(now, Math.random() * 1.5, 0.034);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.016);
  }

  /**
   * Dual-ear binaural linen parting whisper when splitting the deck into left and right halves.
   */
  public playDeckSplit() {
    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer) return;

    const now = ctx.currentTime;
    const sides: Array<{ pan: number; delay: number; freqStart: number; freqEnd: number }> = [
      { pan: -0.44, delay: 0, freqStart: 920, freqEnd: 2150 },
      { pan: 0.44, delay: 0.018, freqStart: 1080, freqEnd: 2450 },
    ];

    for (const s of sides) {
      const start = now + s.delay;
      const voiceMix = ctx.createGain();
      voiceMix.gain.setValueAtTime(1, start);
      const cleanup = this.routeBinaural(ctx, voiceMix, s.pan, 0.85);

      const src = ctx.createBufferSource();
      src.buffer = this.linenNoiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(s.freqStart, start);
      bp.frequency.exponentialRampToValueAtTime(s.freqEnd, start + 0.095);
      bp.Q.setValueAtTime(1.25, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.022);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);

      // Subtle silk sheen layer
      const silk = ctx.createBiquadFilter();
      silk.type = 'highpass';
      silk.frequency.setValueAtTime(4800, start);
      const silkGain = ctx.createGain();
      silkGain.gain.setValueAtTime(0.0001, start);
      silkGain.gain.linearRampToValueAtTime(0.045, start + 0.025);
      silkGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(voiceMix);

      src.connect(silk);
      silk.connect(silkGain);
      silkGain.connect(voiceMix);

      src.onended = () => {
        try {
          src.disconnect();
          bp.disconnect();
          gain.disconnect();
          silk.disconnect();
          silkGain.disconnect();
        } catch {
          // Ignore
        }
        cleanup();
      };
      src.start(start, Math.random() * 1.4, 0.13);
    }
  }

  /**
   * Iconic ASMR bridge waterfall: alternating left/right cards sweeping inward into
   * a crisp paper spring and plush baize-and-walnut tabletop settle thump.
   */
  public playBridgeSpring() {
    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer || !this.crispNoiseBuffer) return;

    const now = ctx.currentTime;
    const totalFlutters = 11;

    for (let i = 0; i < totalFlutters; i++) {
      const progress = i / (totalFlutters - 1);
      // Accelerating waterfall timing
      const offset = progress * 0.105 + Math.pow(progress, 2) * 0.015;
      const start = now + offset;
      // Converges from left/right outer edges cleanly into dead center
      const pan = (i % 2 === 0 ? -1 : 1) * (0.56 * (1 - progress * 0.86));

      const voiceMix = ctx.createGain();
      voiceMix.gain.setValueAtTime(1, start);
      const cleanup = this.routeBinaural(ctx, voiceMix, pan, 0.8);

      const src = ctx.createBufferSource();
      src.buffer = this.crispNoiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1550 + progress * 1950 + (Math.random() - 0.5) * 180, start);
      filter.Q.setValueAtTime(2.0, start);

      const gain = ctx.createGain();
      const envPeak = 0.14 + Math.sin(progress * Math.PI) * 0.09;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(envPeak, start + 0.0025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.022);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(voiceMix);

      src.onended = () => {
        try {
          src.disconnect();
          filter.disconnect();
          gain.disconnect();
        } catch {
          // Ignore
        }
        cleanup();
      };
      src.start(start, Math.random() * 0.7, 0.028);
    }

    // Warm two-hand baize felt & walnut table settle thump
    const settleTime = now + 0.11;
    const thumpMix = ctx.createGain();
    thumpMix.gain.setValueAtTime(1, settleTime);
    const cleanupThump = this.routeBinaural(ctx, thumpMix, 0, 1.0);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, settleTime);
    osc.frequency.exponentialRampToValueAtTime(46, settleTime + 0.095);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, settleTime);
    thumpGain.gain.linearRampToValueAtTime(0.24, settleTime + 0.008);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, settleTime + 0.13);

    // Subtle linen deck-squaring pat
    const patSrc = ctx.createBufferSource();
    patSrc.buffer = this.linenNoiseBuffer;
    const patLp = ctx.createBiquadFilter();
    patLp.type = 'lowpass';
    patLp.frequency.setValueAtTime(1400, settleTime);
    const patGain = ctx.createGain();
    patGain.gain.setValueAtTime(0.0001, settleTime);
    patGain.gain.linearRampToValueAtTime(0.11, settleTime + 0.006);
    patGain.gain.exponentialRampToValueAtTime(0.0001, settleTime + 0.075);

    osc.connect(thumpGain);
    thumpGain.connect(thumpMix);
    patSrc.connect(patLp);
    patLp.connect(patGain);
    patGain.connect(thumpMix);

    osc.onended = () => {
      try {
        osc.disconnect();
        thumpGain.disconnect();
        patSrc.disconnect();
        patLp.disconnect();
        patGain.disconnect();
      } catch {
        // Ignore
      }
      cleanupThump();
    };

    osc.start(settleTime);
    osc.stop(settleTime + 0.145);
    patSrc.start(settleTime, Math.random() * 1.4, 0.09);
  }

  /**
   * Close-mic silky glide when dealing a card across the parlor surface.
   * Adapts warmth to Baize/Velvet/Leather and applies randomized micro-pitch, filter cutoff, and velocity scaling.
   */
  public playCardDeal(pan = 0, velocity = 0.74) {
    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer || !this.crispNoiseBuffer) return;

    const now = ctx.currentTime;
    const dp = getDeckAcousticProfile(this.deckStock);
    const sp = getSurfaceAcousticProfile(this.surface);
    const surfCard = getSurfaceCardFilterMultiplier(this.surface);
    const pitchJitter = computeMicroPitchFactor(Math.random, 0.06);
    const cutoffJitter = computeMicroPitchFactor(Math.random, 0.065);
    const velScale = computeVelocityGainScale(velocity, 0.62, 1.16);

    const targetPan = Math.max(-0.75, Math.min(0.75, pan + (Math.random() - 0.5) * 0.08));
    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, now);
    const cleanup = this.routeBinaural(ctx, voiceMix, targetPan, 0.9 * sp.wetMixMult);

    // Surface acoustic shaping filter (brighter hide slap on leather, softer low-passed brush on baize/velvet)
    const surfaceLp = ctx.createBiquadFilter();
    surfaceLp.type = 'lowpass';
    surfaceLp.frequency.setValueAtTime(
      Math.min(16500, sp.tableCutoffHz * surfCard.cutoffMult * cutoffJitter),
      now
    );
    surfaceLp.Q.setValueAtTime(0.72, now);
    surfaceLp.connect(voiceMix);

    // Layer 1: Surface felt/leather slide friction
    const feltSrc = ctx.createBufferSource();
    feltSrc.buffer = this.linenNoiseBuffer;
    const feltBp = ctx.createBiquadFilter();
    feltBp.type = 'bandpass';
    feltBp.frequency.setValueAtTime(980 * dp.snapFreqMult * pitchJitter * surfCard.cutoffMult, now);
    feltBp.frequency.exponentialRampToValueAtTime(
      2180 * dp.snapFreqMult * pitchJitter * surfCard.cutoffMult,
      now + 0.088
    );
    feltBp.Q.setValueAtTime(1.3, now);

    const feltGain = ctx.createGain();
    feltGain.gain.setValueAtTime(0.0001, now);
    feltGain.gain.linearRampToValueAtTime(0.185 * velScale, now + 0.015);
    feltGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11 * dp.decayMult);

    // Layer 2: Crisp linen air kiss (high-frequency ASMR sheen)
    const silkSrc = ctx.createBufferSource();
    silkSrc.buffer = this.crispNoiseBuffer;
    const silkBp = ctx.createBiquadFilter();
    silkBp.type = 'bandpass';
    silkBp.frequency.setValueAtTime(4700 * dp.snapFreqMult * cutoffJitter, now);
    silkBp.frequency.exponentialRampToValueAtTime(7200 * dp.snapFreqMult * cutoffJitter, now + 0.082);
    silkBp.Q.setValueAtTime(1.4, now);

    const silkGain = ctx.createGain();
    silkGain.gain.setValueAtTime(0.0001, now);
    silkGain.gain.linearRampToValueAtTime(0.072 * dp.airMult * surfCard.airMult * velScale, now + 0.011);
    silkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09 * dp.decayMult);

    // Layer 3: Soft fingertip landing kiss on the table
    const landOsc = ctx.createOscillator();
    landOsc.type = 'sine';
    landOsc.frequency.setValueAtTime(
      Math.max(85, sp.thumpFreqHz * 1.18 * dp.bodyFreqMult * pitchJitter),
      now + 0.072
    );
    landOsc.frequency.exponentialRampToValueAtTime(
      Math.max(46, 66 * dp.bodyFreqMult * pitchJitter),
      now + 0.112
    );
    const landGain = ctx.createGain();
    landGain.gain.setValueAtTime(0.0001, now + 0.072);
    landGain.gain.linearRampToValueAtTime(
      0.068 * dp.thumpGainMult * sp.thumpGainMult * velScale,
      now + 0.078
    );
    landGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12 * dp.decayMult);

    feltSrc.connect(feltBp);
    feltBp.connect(feltGain);
    feltGain.connect(surfaceLp);

    silkSrc.connect(silkBp);
    silkBp.connect(silkGain);
    silkGain.connect(surfaceLp);

    landOsc.connect(landGain);
    landGain.connect(surfaceLp);

    landOsc.onended = () => {
      try {
        feltSrc.disconnect();
        feltBp.disconnect();
        feltGain.disconnect();
        silkSrc.disconnect();
        silkBp.disconnect();
        silkGain.disconnect();
        landOsc.disconnect();
        landGain.disconnect();
        surfaceLp.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    };

    feltSrc.start(now, Math.random() * 1.4, 0.125);
    silkSrc.start(now, Math.random() * 0.7, 0.105);
    landOsc.start(now + 0.072);
    landOsc.stop(now + 0.128);
  }

  /**
   * Subtle linen-over-felt slide cue for card fan/grid repositioning and hand draws.
   */
  public playCardSlide(pan = 0, velocity = 0.64) {
    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer) return;

    const now = ctx.currentTime;
    const dp = getDeckAcousticProfile(this.deckStock);
    const sp = getSurfaceAcousticProfile(this.surface);
    const surfCard = getSurfaceCardFilterMultiplier(this.surface);
    const pitchJitter = computeMicroPitchFactor(Math.random, 0.055);
    const cutoffJitter = computeMicroPitchFactor(Math.random, 0.06);
    const velScale = computeVelocityGainScale(velocity, 0.52, 1.12);

    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, now);
    const cleanup = this.routeBinaural(ctx, voiceMix, pan, 0.75 * sp.wetMixMult);

    const surfaceLp = ctx.createBiquadFilter();
    surfaceLp.type = 'lowpass';
    surfaceLp.frequency.setValueAtTime(
      Math.min(14000, sp.tableCutoffHz * surfCard.cutoffMult * cutoffJitter),
      now
    );
    surfaceLp.connect(voiceMix);

    const src = ctx.createBufferSource();
    src.buffer = this.linenNoiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(surfCard.slideBaseHz * 0.78 * dp.snapFreqMult * pitchJitter, now);
    bp.frequency.exponentialRampToValueAtTime(
      surfCard.slideBaseHz * 1.24 * dp.snapFreqMult * pitchJitter,
      now + 0.072
    );
    bp.Q.setValueAtTime(1.45, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.095 * velScale, now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.088 * dp.decayMult);

    src.connect(bp);
    bp.connect(g);
    g.connect(surfaceLp);

    src.onended = () => {
      try {
        src.disconnect();
        bp.disconnect();
        g.disconnect();
        surfaceLp.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    };

    src.start(now, Math.random() * 1.4, 0.1);
  }

  /**
   * Two-stage crisp parchment flick when turning a card over on the surface.
   */
  public playCardFlip(pan = 0, velocity = 0.75) {
    const ctx = this.ensureContext();
    if (!ctx || !this.crispNoiseBuffer || !this.linenNoiseBuffer) return;

    const now = ctx.currentTime;
    const dp = getDeckAcousticProfile(this.deckStock);
    const sp = getSurfaceAcousticProfile(this.surface);
    const surfCard = getSurfaceCardFilterMultiplier(this.surface);
    const pitchJitter = computeMicroPitchFactor(Math.random, 0.055);
    const cutoffJitter = computeMicroPitchFactor(Math.random, 0.06);
    const velScale = computeVelocityGainScale(velocity, 0.62, 1.15);

    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, now);
    const cleanup = this.routeBinaural(ctx, voiceMix, pan, 0.8 * sp.wetMixMult);

    const surfaceLp = ctx.createBiquadFilter();
    surfaceLp.type = 'lowpass';
    surfaceLp.frequency.setValueAtTime(
      Math.min(16500, sp.tableCutoffHz * surfCard.cutoffMult * cutoffJitter),
      now
    );
    surfaceLp.Q.setValueAtTime(0.7, now);
    surfaceLp.connect(voiceMix);

    // Stage 1: Crisp cardstock corner lift
    const liftSrc = ctx.createBufferSource();
    liftSrc.buffer = this.crispNoiseBuffer;
    const liftHp = ctx.createBiquadFilter();
    liftHp.type = 'bandpass';
    liftHp.frequency.setValueAtTime(3400 * dp.snapFreqMult * pitchJitter, now);
    liftHp.frequency.exponentialRampToValueAtTime(6400 * dp.snapFreqMult * pitchJitter, now + 0.026);
    liftHp.Q.setValueAtTime(1.5, now);

    const liftGain = ctx.createGain();
    liftGain.gain.setValueAtTime(0.0001, now);
    liftGain.gain.linearRampToValueAtTime(0.165 * dp.airMult * surfCard.airMult * velScale, now + 0.003);
    liftGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032 * dp.decayMult);

    // Stage 2: Air-pocket settle slap on table (24ms later)
    const slapTime = now + 0.024;
    const slapSrc = ctx.createBufferSource();
    slapSrc.buffer = this.linenNoiseBuffer;
    const slapBp = ctx.createBiquadFilter();
    slapBp.type = 'bandpass';
    slapBp.frequency.setValueAtTime(1500 * dp.snapFreqMult * surfCard.cutoffMult * pitchJitter, slapTime);
    slapBp.Q.setValueAtTime(1.1, slapTime);

    const slapGain = ctx.createGain();
    slapGain.gain.setValueAtTime(0.0001, slapTime);
    slapGain.gain.linearRampToValueAtTime(
      0.135 * dp.thumpGainMult * sp.thumpGainMult * velScale,
      slapTime + 0.004
    );
    slapGain.gain.exponentialRampToValueAtTime(0.0001, slapTime + 0.045 * dp.decayMult);

    const bodyOsc = ctx.createOscillator();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(205 * dp.bodyFreqMult * pitchJitter, slapTime);
    bodyOsc.frequency.exponentialRampToValueAtTime(80 * dp.bodyFreqMult * pitchJitter, slapTime + 0.03 * dp.decayMult);
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, slapTime);
    bodyGain.gain.linearRampToValueAtTime(
      0.078 * dp.thumpGainMult * sp.thumpGainMult * velScale,
      slapTime + 0.003
    );
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, slapTime + 0.036 * dp.decayMult);

    liftSrc.connect(liftHp);
    liftHp.connect(liftGain);
    liftGain.connect(surfaceLp);

    slapSrc.connect(slapBp);
    slapBp.connect(slapGain);
    slapGain.connect(surfaceLp);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(surfaceLp);

    slapSrc.onended = () => {
      try {
        liftSrc.disconnect();
        liftHp.disconnect();
        liftGain.disconnect();
        slapSrc.disconnect();
        slapBp.disconnect();
        slapGain.disconnect();
        bodyOsc.disconnect();
        bodyGain.disconnect();
        surfaceLp.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    };

    liftSrc.start(now, Math.random() * 0.7, 0.038);
    slapSrc.start(slapTime, Math.random() * 1.4, 0.052);
    bodyOsc.start(slapTime);
    bodyOsc.stop(slapTime + 0.042);
  }

  /**
   * Subtle tactile detent sound when seating or lifting a die in its antique-brass cradle.
   */
  public playDieHold(held: boolean, pan = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.crispNoiseBuffer) return;

    const now = ctx.currentTime;
    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, now);
    const cleanup = this.routeBinaural(ctx, voiceMix, pan, 0.85);

    // Subtle brass detent chime when locking, softer felt lift when releasing
    const f1 = held ? 1920 : 1280;
    const f2 = held ? 3360 : 2040;
    const dur = held ? 0.055 : 0.032;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(f1, now);
    osc1.frequency.exponentialRampToValueAtTime(f1 * 0.94, now + dur);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(f2, now);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(held ? 0.085 : 0.055, now + 0.002);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(held ? 0.042 : 0.02, now + 0.0015);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.75);

    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = this.crispNoiseBuffer;
    const clickBp = ctx.createBiquadFilter();
    clickBp.type = 'bandpass';
    clickBp.frequency.setValueAtTime(held ? 4200 : 2400, now);
    clickBp.Q.setValueAtTime(2.5, now);
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.0001, now);
    clickGain.gain.linearRampToValueAtTime(0.09, now + 0.0015);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);

    osc1.connect(g1);
    g1.connect(voiceMix);
    osc2.connect(g2);
    g2.connect(voiceMix);
    clickSrc.connect(clickBp);
    clickBp.connect(clickGain);
    clickGain.connect(voiceMix);

    osc1.onended = () => {
      try {
        osc1.disconnect();
        osc2.disconnect();
        g1.disconnect();
        g2.disconnect();
        clickSrc.disconnect();
        clickBp.disconnect();
        clickGain.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    };

    osc1.start(now);
    osc1.stop(now + dur + 0.008);
    osc2.start(now);
    osc2.stop(now + dur);
    clickSrc.start(now, Math.random() * 0.7, 0.016);
  }

  /**
   * Internal modal impact generator for a single physical die contact (either inside the leather cup
   * or bouncing onto the baize-and-walnut tabletop).
   */
  private triggerModalDieHit(
    ctx: AudioContext,
    startTime: number,
    pan: number,
    amplitude: number,
    profile: MaterialAcousticProfile,
    inCup: boolean
  ) {
    if (!this.crispNoiseBuffer || !this.linenNoiseBuffer) return;

    const surfaceProfile = getSurfaceAcousticProfile(this.surface);

    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, startTime);
    const cleanup = this.routeBinaural(
      ctx,
      voiceMix,
      pan,
      (inCup ? 0.55 : 0.95) * surfaceProfile.wetMixMult
    );

    let targetNode: AudioNode = voiceMix;
    let cupFilter: BiquadFilterNode | null = null;
    const cutoffVariance = computeMicroPitchFactor(Math.random, 0.06);
    cupFilter = ctx.createBiquadFilter();
    cupFilter.type = 'lowpass';
    cupFilter.frequency.setValueAtTime(
      inCup ? 4600 * cutoffVariance : surfaceProfile.tableCutoffHz * cutoffVariance,
      startTime
    );
    cupFilter.Q.setValueAtTime(inCup ? 1.1 : 0.75, startTime);
    cupFilter.connect(voiceMix);
    targetNode = cupFilter;

    const pitchVariance = computeMicroPitchFactor(Math.random, 0.055);
    const baseFreq =
      (profile.baseFreqMin + Math.random() * (profile.baseFreqMax - profile.baseFreqMin)) *
      pitchVariance;
    const decay = profile.decaySec * (0.85 + Math.random() * 0.3);

    const oscs: OscillatorNode[] = [];
    const gains: GainNode[] = [];

    // 3 inharmonic physical material partials
    profile.partials.forEach((ratio, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const f = baseFreq * ratio * (0.97 + Math.random() * 0.06);
      osc.frequency.setValueAtTime(f, startTime);
      osc.frequency.exponentialRampToValueAtTime(f * 0.92, startTime + decay);

      const g = ctx.createGain();
      const partialDecay = decay / (1 + idx * 0.48);
      const peak = Math.max(0.0005, amplitude * profile.partialWeights[idx] * 0.24);
      g.gain.setValueAtTime(0.0001, startTime);
      g.gain.linearRampToValueAtTime(peak, startTime + 0.0014);
      g.gain.exponentialRampToValueAtTime(0.0001, startTime + partialDecay);

      osc.connect(g);
      g.connect(targetNode);
      oscs.push(osc);
      gains.push(g);
    });

    // Hard contact transient click
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = this.crispNoiseBuffer;
    const clickBp = ctx.createBiquadFilter();
    clickBp.type = 'bandpass';
    clickBp.frequency.setValueAtTime(profile.clickFreqHz * (0.85 + Math.random() * 0.3), startTime);
    clickBp.Q.setValueAtTime(1.9, startTime);
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.0001, startTime);
    clickGain.gain.linearRampToValueAtTime(Math.max(0.0005, amplitude * 0.22), startTime + 0.0012);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.011);
    clickSrc.connect(clickBp);
    clickBp.connect(clickGain);
    clickGain.connect(targetNode);

    // Surface-tuned tabletop or leather cup wall body thud
    const thumpOsc = ctx.createOscillator();
    thumpOsc.type = 'sine';
    const thumpFreq = inCup
      ? 165 + Math.random() * 45
      : surfaceProfile.thumpFreqHz + (Math.random() - 0.5) * 28;
    const thumpDecay = inCup ? 0.044 : surfaceProfile.thumpDecaySec;
    thumpOsc.frequency.setValueAtTime(thumpFreq, startTime);
    thumpOsc.frequency.exponentialRampToValueAtTime(thumpFreq * 0.42, startTime + thumpDecay);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, startTime);
    thumpGain.gain.linearRampToValueAtTime(
      Math.max(
        0.0005,
        amplitude *
          profile.thumpWeight *
          (inCup ? 0.14 : 0.22 * surfaceProfile.thumpGainMult)
      ),
      startTime + 0.003
    );
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, startTime + thumpDecay + 0.01);
    thumpOsc.connect(thumpGain);
    thumpGain.connect(voiceMix);

    const stopAt = startTime + Math.max(decay + 0.015, thumpDecay + 0.02);

    thumpOsc.onended = () => {
      try {
        oscs.forEach((o) => o.disconnect());
        gains.forEach((g) => g.disconnect());
        clickSrc.disconnect();
        clickBp.disconnect();
        clickGain.disconnect();
        thumpOsc.disconnect();
        thumpGain.disconnect();
        cupFilter?.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    };

    oscs.forEach((o) => {
      o.start(startTime);
      o.stop(stopAt);
    });
    clickSrc.start(startTime, Math.random() * 0.7, 0.016);
    thumpOsc.start(startTime);
    thumpOsc.stop(stopAt);
  }

  /**
   * Resonant material-accurate rattle swirling inside the leather dice cup while shaking.
   */
  public playDiceRattle(intensity = 0.6, material: DiceAcousticMaterial = 'mixed') {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const profile = getMaterialAcousticProfile(material);
    const taps = intensity > 0.65 ? 3 : 2;

    for (let i = 0; i < taps; i++) {
      const offset = i * (0.019 + Math.random() * 0.018);
      // Swirling stereo movement inside the cup
      const pan = (Math.random() - 0.5) * 0.92;
      const amp = 0.42 + intensity * 0.45;
      this.triggerModalDieHit(ctx, now + offset, pan, amp, profile, true);
    }
  }

  /**
   * Physically decaying stereo binaural dice clatter across the baize-and-walnut tabletop.
   * Accepts optional normalized stereo pans (-0.75..0.75) matching each rolled die's felt position.
   */
  public playDiceCast(
    dieCount: number,
    energy = 0.7,
    material: DiceAcousticMaterial = 'mixed',
    diePans?: number[]
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer) return;

    const now = ctx.currentTime;
    const profile = getMaterialAcousticProfile(material);
    const bounces = Math.min(14, Math.max(4, dieCount * 2 + Math.round(energy * 4)));

    // Initial subtle leather-cup release swoosh
    const cupVoice = ctx.createGain();
    cupVoice.gain.setValueAtTime(1, now);
    const cleanupCup = this.routeBinaural(ctx, cupVoice, 0, 0.75);
    const cupSrc = ctx.createBufferSource();
    cupSrc.buffer = this.linenNoiseBuffer;
    const cupLp = ctx.createBiquadFilter();
    cupLp.type = 'bandpass';
    cupLp.frequency.setValueAtTime(620, now);
    cupLp.frequency.exponentialRampToValueAtTime(1450, now + 0.07);
    cupLp.Q.setValueAtTime(1.0, now);
    const cupGain = ctx.createGain();
    cupGain.gain.setValueAtTime(0.0001, now);
    cupGain.gain.linearRampToValueAtTime(0.11 * (0.6 + energy * 0.4), now + 0.012);
    cupGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    cupSrc.connect(cupLp);
    cupLp.connect(cupGain);
    cupGain.connect(cupVoice);
    cupSrc.onended = () => {
      try {
        cupSrc.disconnect();
        cupLp.disconnect();
        cupGain.disconnect();
      } catch {
        // Ignore
      }
      cleanupCup();
    };
    cupSrc.start(now, Math.random() * 1.4, 0.095);

    // Spatially distributed tabletop bounces with accelerating gravity-settle cadence
    let cursor = 0.018;
    for (let i = 0; i < bounces; i++) {
      const t = i / Math.max(1, bounces - 1);
      const decay = Math.pow(1 - t * 0.78, 1.25);
      const pan =
        diePans && diePans.length > 0
          ? diePans[i % diePans.length] + (Math.random() - 0.5) * 0.12
          : (Math.random() - 0.5) * 1.3;

      const amp = decay * (0.58 + energy * 0.42);
      this.triggerModalDieHit(ctx, now + cursor, pan, amp, profile, false);

      // Subtle resonant American black walnut wall clack on energetic wide bounces
      if (i > 0 && i < 5 && energy > 0.55 && Math.abs(pan) > 0.36 && Math.random() < 0.52) {
        this.triggerWalnutRailClack(ctx, now + cursor + 0.008, pan * 1.15, amp * 0.68);
      }

      // Realistic bounce spacing: larger first arcs, tightening micro-skitters at settle
      const step = (0.048 - t * 0.022) * (0.75 + Math.random() * 0.5);
      cursor += Math.max(0.016, step);
    }
  }

  /**
   * Warm wooden walnut-rail rim clack when a die ricochets near the table border.
   */
  private triggerWalnutRailClack(
    ctx: AudioContext,
    startTime: number,
    pan: number,
    amplitude: number
  ) {
    if (!this.crispNoiseBuffer) return;

    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, startTime);
    const cleanup = this.routeBinaural(ctx, voiceMix, pan, 1.05);

    const woodyFreq = 610 + Math.random() * 140;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(woodyFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(woodyFreq * 0.58, startTime + 0.036);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(Math.max(0.0005, amplitude * 0.16), startTime + 0.0018);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.042);

    const knockSrc = ctx.createBufferSource();
    knockSrc.buffer = this.crispNoiseBuffer;
    const knockBp = ctx.createBiquadFilter();
    knockBp.type = 'bandpass';
    knockBp.frequency.setValueAtTime(1180 + Math.random() * 260, startTime);
    knockBp.Q.setValueAtTime(2.6, startTime);
    const knockGain = ctx.createGain();
    knockGain.gain.setValueAtTime(0.0001, startTime);
    knockGain.gain.linearRampToValueAtTime(Math.max(0.0005, amplitude * 0.18), startTime + 0.0015);
    knockGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.016);

    osc.connect(g);
    g.connect(voiceMix);
    knockSrc.connect(knockBp);
    knockBp.connect(knockGain);
    knockGain.connect(voiceMix);

    osc.onended = () => {
      try {
        osc.disconnect();
        g.disconnect();
        knockSrc.disconnect();
        knockBp.disconnect();
        knockGain.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    };

    osc.start(startTime);
    osc.stop(startTime + 0.048);
    knockSrc.start(startTime, Math.random() * 0.65, 0.02);
  }

  /**
   * Stereo binaural linen-card swirl ASMR sweep for the tabletop Wash shuffle.
   */
  public playWashSwirl() {
    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer) return;

    const now = ctx.currentTime;
    const surfaceProfile = getSurfaceAcousticProfile(this.surface);
    const sweeps = [
      { delay: 0, dur: 0.24, pan: -0.45, gain: 0.13 },
      { delay: 0.16, dur: 0.26, pan: 0.42, gain: 0.12 },
      { delay: 0.34, dur: 0.22, pan: -0.15, gain: 0.1 },
    ];

    for (const s of sweeps) {
      const voiceMix = ctx.createGain();
      voiceMix.gain.setValueAtTime(1, now + s.delay);
      const cleanup = this.routeBinaural(ctx, voiceMix, s.pan, surfaceProfile.wetMixMult);

      const src = ctx.createBufferSource();
      src.buffer = this.linenNoiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(surfaceProfile.slideFreqHz * 0.65, now + s.delay);
      bp.frequency.exponentialRampToValueAtTime(surfaceProfile.slideFreqHz * 1.45, now + s.delay + s.dur * 0.55);
      bp.frequency.exponentialRampToValueAtTime(surfaceProfile.slideFreqHz * 0.8, now + s.delay + s.dur);
      bp.Q.setValueAtTime(1.15, now + s.delay);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + s.delay);
      g.gain.linearRampToValueAtTime(s.gain, now + s.delay + s.dur * 0.28);
      g.gain.exponentialRampToValueAtTime(0.0001, now + s.delay + s.dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(voiceMix);

      src.onended = () => {
        try {
          src.disconnect();
          bp.disconnect();
          g.disconnect();
        } catch {
          // Ignore
        }
        cleanup();
      };

      src.start(now + s.delay, Math.random() * 1.2, s.dur + 0.02);
    }
  }

  /**
   * Crisp bone/ebony/porcelain domino tile clack (double-transient modal knock + wood/felt body).
   */
  public playDominoClack(
    pan = 0,
    intensity = 0.72,
    material: 'bone' | 'polychrome' | 'obsidian' | 'porcelain' = 'bone',
    pitchMult = 1
  ) {
    const ctx = this.ensureContext();
    if (!ctx || !this.crispNoiseBuffer) return;

    const now = ctx.currentTime;
    const surfaceProfile = getSurfaceAcousticProfile(this.surface);
    const amp = Math.max(0.12, Math.min(1.2, intensity));
    const clampedPitch = Math.max(0.75, Math.min(1.48, pitchMult));
    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, now);
    const cleanup = this.routeBinaural(ctx, voiceMix, pan, surfaceProfile.wetMixMult);

    // Distinct acoustic resonance per tile craft material
    const baseHz =
      material === 'porcelain'
        ? 1980
        : material === 'obsidian'
          ? 1420
          : 1640;
    const partialRatio = material === 'porcelain' ? 2.12 : 1.78;
    const pitchJitter = computeMicroPitchFactor(Math.random, 0.06);
    const cutoffJitter = computeMicroPitchFactor(Math.random, 0.06);
    const velScale = computeVelocityGainScale(amp, 0.5, 1.15);
    const f1 = baseHz * pitchJitter * clampedPitch;
    const f2 = f1 * partialRatio;

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(f1 * 1.06, now);
    osc1.frequency.exponentialRampToValueAtTime(f1, now + 0.012);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(f2, now);

    const g1 = ctx.createGain();
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.linearRampToValueAtTime(0.155 * velScale, now + 0.0014);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, now);
    g2.gain.linearRampToValueAtTime(0.078 * velScale, now + 0.001);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

    // Table settle thud beneath the bone clack
    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(
      surfaceProfile.thumpFreqHz * (1.22 + (clampedPitch - 1) * 0.22) * pitchJitter,
      now
    );
    thud.frequency.exponentialRampToValueAtTime(surfaceProfile.thumpFreqHz * 0.55, now + 0.045);

    const thudGain = ctx.createGain();
    thudGain.gain.setValueAtTime(0.0001, now);
    thudGain.gain.linearRampToValueAtTime(0.11 * velScale * surfaceProfile.thumpGainMult, now + 0.002);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.048);

    // Crisp transient click modulated by tabletop absorption warmth
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = this.crispNoiseBuffer;
    const clickBp = ctx.createBiquadFilter();
    clickBp.type = 'bandpass';
    const surfaceBright = this.surface === 'leather' ? 1.12 : this.surface === 'velvet' ? 0.82 : 0.96;
    clickBp.frequency.setValueAtTime(
      (material === 'porcelain' ? 4200 : 3200) * (0.94 + (clampedPitch - 1) * 0.4) * surfaceBright * cutoffJitter,
      now
    );
    clickBp.Q.setValueAtTime(2.2, now);
    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.0001, now);
    clickGain.gain.linearRampToValueAtTime(0.18 * amp, now + 0.001);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.014);

    osc1.connect(g1);
    osc2.connect(g2);
    thud.connect(thudGain);
    clickSrc.connect(clickBp);
    clickBp.connect(clickGain);

    g1.connect(voiceMix);
    g2.connect(voiceMix);
    thudGain.connect(voiceMix);
    clickGain.connect(voiceMix);

    thud.onended = () => {
      try {
        osc1.disconnect();
        osc2.disconnect();
        thud.disconnect();
        clickSrc.disconnect();
        clickBp.disconnect();
        g1.disconnect();
        g2.disconnect();
        thudGain.disconnect();
        clickGain.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    };

    osc1.start(now);
    osc2.start(now);
    thud.start(now);
    clickSrc.start(now, Math.random() * 0.7, 0.018);

    osc1.stop(now + 0.046);
    osc2.stop(now + 0.028);
    thud.stop(now + 0.052);
  }

  /**
   * Gentle bandpassed tactile scrape when dragging tiles across wood, wool baize, or velvet.
   */
  public playDominoScrape(pan = 0, speed = 0.5) {
    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer) return;

    const now = ctx.currentTime;
    const surfaceProfile = getSurfaceAcousticProfile(this.surface);
    const normSpeed = Math.max(0.15, Math.min(1, speed));
    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, now);
    const cleanup = this.routeBinaural(ctx, voiceMix, pan, surfaceProfile.wetMixMult * 0.7);

    const src = ctx.createBufferSource();
    src.buffer = this.linenNoiseBuffer;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(surfaceProfile.slideFreqHz * (0.72 + normSpeed * 0.32), now);
    bp.Q.setValueAtTime(1.6, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.048 * normSpeed, now + 0.016);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);

    src.connect(bp);
    bp.connect(g);
    g.connect(voiceMix);

    src.onended = () => {
      try {
        src.disconnect();
        bp.disconnect();
        g.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    };

    src.start(now, Math.random() * 1.4, 0.075);
  }

  /**
   * Multi-tile swirling clack burst when shuffling the boneyard face-down.
   */
  public playDominoWash(material: 'bone' | 'polychrome' | 'obsidian' | 'porcelain' = 'bone') {
    const offsets = [0, 55, 115, 185, 260, 345, 430];
    offsets.forEach((ms, i) => {
      const pan = ((i % 2 === 0 ? -1 : 1) * (0.18 + (i % 3) * 0.16));
      window.setTimeout(() => {
        this.playDominoScrape(pan * 0.7, 0.65);
        this.playDominoClack(pan, 0.35 + (i % 3) * 0.12, material);
      }, ms);
    });
  }

  /**
   * Soft antique-brass magnetic detent click when two matching dominoes clasp into an in-rack chain.
   */
  public playDominoMagneticSnap(pan = 0, pitchMult = 1) {
    const ctx = this.ensureContext();
    if (!ctx || !this.crispNoiseBuffer) return;

    const now = ctx.currentTime;
    const clampedPitch = Math.max(0.85, Math.min(1.35, pitchMult));
    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, now);
    const cleanup = this.routeBinaural(ctx, voiceMix, pan, 0.22);

    // Subtle crisp brass clasp ping + muted damped harmonic
    const ping = ctx.createOscillator();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(1480 * clampedPitch, now);
    ping.frequency.exponentialRampToValueAtTime(1760 * clampedPitch, now + 0.016);

    const overtone = ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(2920 * clampedPitch, now);

    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.0001, now);
    pg.gain.linearRampToValueAtTime(0.068, now + 0.002);
    pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    const og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, now);
    og.gain.linearRampToValueAtTime(0.032, now + 0.0012);
    og.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    // Tiny magnetic click transient
    const click = ctx.createBufferSource();
    click.buffer = this.crispNoiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3600 * clampedPitch, now);
    bp.Q.setValueAtTime(3.1, now);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.0001, now);
    cg.gain.linearRampToValueAtTime(0.085, now + 0.0008);
    cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.011);

    ping.connect(pg);
    overtone.connect(og);
    click.connect(bp);
    bp.connect(cg);
    pg.connect(voiceMix);
    og.connect(voiceMix);
    cg.connect(voiceMix);

    ping.onended = () => {
      try {
        ping.disconnect();
        overtone.disconnect();
        click.disconnect();
        bp.disconnect();
        pg.disconnect();
        og.disconnect();
        cg.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    };

    ping.start(now);
    overtone.start(now);
    click.start(now, Math.random() * 0.6, 0.014);
    ping.stop(now + 0.072);
    overtone.stop(now + 0.038);
  }

  /**
   * Binaural walnut-and-brass parlor desk drawer slide (opening unlatch + dry wood runner glide,
   * closing runner glide + solid walnut seat & brass ball-catch click).
   */
  public playDrawerSlide(opening: boolean) {
    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer || !this.crispNoiseBuffer) return;

    const now = ctx.currentTime;
    const voiceMix = ctx.createGain();
    voiceMix.gain.setValueAtTime(1, now);
    const cleanup = this.routeBinaural(ctx, voiceMix, 0, 0.85);

    const dur = opening ? 0.195 : 0.17;

    // Layer 1: Dry-wood dovetail runner glide (warm bandpassed noise)
    const slideSrc = ctx.createBufferSource();
    slideSrc.buffer = this.linenNoiseBuffer;
    const slideBp = ctx.createBiquadFilter();
    slideBp.type = 'bandpass';
    slideBp.frequency.setValueAtTime(opening ? 320 : 660, now);
    slideBp.frequency.exponentialRampToValueAtTime(opening ? 740 : 280, now + dur);
    slideBp.Q.setValueAtTime(1.5, now);

    const slideGain = ctx.createGain();
    slideGain.gain.setValueAtTime(0.0001, now);
    slideGain.gain.linearRampToValueAtTime(0.11, now + 0.025);
    slideGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    slideSrc.connect(slideBp);
    slideBp.connect(slideGain);
    slideGain.connect(voiceMix);

    // Layer 2: Warm walnut cabinet resonance
    const woodOsc = ctx.createOscillator();
    woodOsc.type = 'triangle';
    const settleTime = now + (opening ? 0.172 : 0.148);
    woodOsc.frequency.setValueAtTime(opening ? 116 : 148, settleTime);
    woodOsc.frequency.exponentialRampToValueAtTime(opening ? 54 : 64, settleTime + 0.055);

    const woodGain = ctx.createGain();
    woodGain.gain.setValueAtTime(0.0001, settleTime);
    woodGain.gain.linearRampToValueAtTime(opening ? 0.095 : 0.15, settleTime + 0.004);
    woodGain.gain.exponentialRampToValueAtTime(0.0001, settleTime + 0.068);

    woodOsc.connect(woodGain);
    woodGain.connect(voiceMix);

    // Layer 3: Antique-brass ball-catch detent click (unlatch on open, latch on close)
    const latchTime = opening ? now + 0.004 : now + 0.152;
    const latchOsc = ctx.createOscillator();
    latchOsc.type = 'sine';
    latchOsc.frequency.setValueAtTime(opening ? 2280 : 1860, latchTime);
    latchOsc.frequency.exponentialRampToValueAtTime(opening ? 1640 : 1380, latchTime + 0.024);

    const latchGain = ctx.createGain();
    latchGain.gain.setValueAtTime(0.0001, latchTime);
    latchGain.gain.linearRampToValueAtTime(opening ? 0.055 : 0.068, latchTime + 0.0015);
    latchGain.gain.exponentialRampToValueAtTime(0.0001, latchTime + 0.028);

    const tickSrc = ctx.createBufferSource();
    tickSrc.buffer = this.crispNoiseBuffer;
    const tickBp = ctx.createBiquadFilter();
    tickBp.type = 'bandpass';
    tickBp.frequency.setValueAtTime(opening ? 3600 : 2800, latchTime);
    tickBp.Q.setValueAtTime(2.6, latchTime);
    const tickGain = ctx.createGain();
    tickGain.gain.setValueAtTime(0.0001, latchTime);
    tickGain.gain.linearRampToValueAtTime(0.075, latchTime + 0.0012);
    tickGain.gain.exponentialRampToValueAtTime(0.0001, latchTime + 0.012);

    latchOsc.connect(latchGain);
    latchGain.connect(voiceMix);
    tickSrc.connect(tickBp);
    tickBp.connect(tickGain);
    tickGain.connect(voiceMix);

    woodOsc.onended = () => {
      try {
        slideSrc.disconnect();
        slideBp.disconnect();
        slideGain.disconnect();
        woodOsc.disconnect();
        woodGain.disconnect();
        latchOsc.disconnect();
        latchGain.disconnect();
        tickSrc.disconnect();
        tickBp.disconnect();
        tickGain.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    };

    slideSrc.start(now, Math.random() * 1.4, dur + 0.015);
    woodOsc.start(settleTime);
    woodOsc.stop(settleTime + 0.074);
    latchOsc.start(latchTime);
    latchOsc.stop(latchTime + 0.032);
    tickSrc.start(latchTime, Math.random() * 0.65, 0.016);
  }

  /**
   * Celebratory vintage steam locomotive audio for going out in Mexican Train:
   * unhurried, accelerating 5-stroke "CHUGGA CHUGGA CHUGGA CHUGGA CHUGGA"
   * steam-chest & rail-clack sequence, followed by two rich multi-pipe "CHOO CHOO"
   * brass whistle blasts, brass station bell, and a gentle pressure-release hiss.
   * Pure zero-asset Web Audio synthesis.
   */
  public playSteamTrainCelebration() {
    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer || !this.crispNoiseBuffer) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.92, now);
    const cleanup = this.routeBinaural(ctx, master, 0, 0.96);

    // Gentle soft-clipper for warm cast-iron boiler body
    const warmShaper = ctx.createWaveShaper();
    const curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const x = (i * 2) / 255 - 1;
      curve[i] = Math.tanh(x * 1.45);
    }
    warmShaper.curve = curve;
    warmShaper.connect(master);

    // Helper: synthesizes one physical steam-cylinder exhaust stroke ("CHUG" or "-ga")
    const triggerSteamStroke = (
      offsetSec: number,
      accent: 'heavy' | 'light',
      cycleIndex: number,
      intensity = 1.0
    ) => {
      const t = now + offsetSec;
      const isHeavy = accent === 'heavy';
      const dur = isHeavy ? 0.28 : 0.21;
      const amp = (isHeavy ? 0.22 : 0.14) * intensity;

      // A. Warm iron steam-chest thump
      const chest = ctx.createOscillator();
      chest.type = 'triangle';
      const startFreq = (isHeavy ? 96 : 78) + cycleIndex * 4;
      const endFreq = isHeavy ? 46 : 44;
      chest.frequency.setValueAtTime(startFreq, t);
      chest.frequency.exponentialRampToValueAtTime(endFreq, t + (isHeavy ? 0.14 : 0.1));

      const chestGain = ctx.createGain();
      chestGain.gain.setValueAtTime(0.0001, t);
      chestGain.gain.linearRampToValueAtTime((isHeavy ? 0.14 : 0.08) * intensity, t + 0.014);
      chestGain.gain.exponentialRampToValueAtTime(0.0001, t + (isHeavy ? 0.17 : 0.12));

      chest.connect(chestGain);
      chestGain.connect(warmShaper);
      chest.start(t);
      chest.stop(t + 0.2);

      // B. Low-mid smokestack exhaust woof ("CHU-")
      const bodySrc = ctx.createBufferSource();
      bodySrc.buffer = this.linenNoiseBuffer!;
      const bodyBp = ctx.createBiquadFilter();
      bodyBp.type = 'bandpass';
      bodyBp.frequency.setValueAtTime((isHeavy ? 290 : 350) + cycleIndex * 18, t);
      bodyBp.frequency.exponentialRampToValueAtTime(isHeavy ? 175 : 220, t + dur);
      bodyBp.Q.setValueAtTime(0.95, t);

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.0001, t);
      bodyGain.gain.linearRampToValueAtTime(amp, t + 0.028);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      bodySrc.connect(bodyBp);
      bodyBp.connect(bodyGain);
      bodyGain.connect(warmShaper);
      bodySrc.start(t, (cycleIndex * 0.23 + (isHeavy ? 0 : 0.11)) % 1.4, dur + 0.03);

      // C. Crisp valve-steam burst ("-SH") sweeping downward in pitch
      const valveSrc = ctx.createBufferSource();
      valveSrc.buffer = this.crispNoiseBuffer!;
      const valveBp = ctx.createBiquadFilter();
      valveBp.type = 'bandpass';
      valveBp.frequency.setValueAtTime((isHeavy ? 1150 : 1420) + cycleIndex * 55, t);
      valveBp.frequency.exponentialRampToValueAtTime(isHeavy ? 460 : 580, t + dur * 0.85);
      valveBp.Q.setValueAtTime(1.15, t);

      const valveGain = ctx.createGain();
      valveGain.gain.setValueAtTime(0.0001, t);
      valveGain.gain.linearRampToValueAtTime((isHeavy ? 0.12 : 0.088) * intensity, t + 0.018);
      valveGain.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.9);

      valveSrc.connect(valveBp);
      valveBp.connect(valveGain);
      valveGain.connect(master);
      valveSrc.start(t, (cycleIndex * 0.17 + (isHeavy ? 0.05 : 0.37)) % 0.65, dur + 0.02);

      // D. Subtle iron rail-joint tie clack on heavy downbeats once rolling
      if (isHeavy && cycleIndex >= 1) {
        const clack = ctx.createBufferSource();
        clack.buffer = this.crispNoiseBuffer!;
        const clackBp = ctx.createBiquadFilter();
        clackBp.type = 'bandpass';
        clackBp.frequency.setValueAtTime(1680 + cycleIndex * 90, t);
        clackBp.Q.setValueAtTime(3.2, t);
        const clackGain = ctx.createGain();
        clackGain.gain.setValueAtTime(0.0001, t + 0.004);
        clackGain.gain.linearRampToValueAtTime(0.032 * intensity, t + 0.008);
        clackGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.032);
        clack.connect(clackBp);
        clackBp.connect(clackGain);
        clackGain.connect(master);
        clack.start(t + 0.004, (cycleIndex * 0.21) % 0.6, 0.04);
      }
    };

    // 1. Unhurried, accelerating 5x "CHUGGA" departure cadence (~3.1s total)
    const chuggaCycles: Array<[number, number, number]> = [
      // [heavyOffset, lightOffset ("-ga"), intensity]
      [0.0, 0.36, 0.88],
      [0.78, 1.09, 0.94],
      [1.46, 1.73, 1.0],
      [2.06, 2.3, 1.04],
      [2.6, 2.82, 1.08],
    ];
    chuggaCycles.forEach(([heavyAt, lightAt, intensity], idx) => {
      triggerSteamStroke(heavyAt, 'heavy', idx, intensity);
      triggerSteamStroke(lightAt, 'light', idx, intensity * 0.95);
    });

    // Subtle quieter coasting chuffs riding softly beneath the whistles so the train keeps rolling
    [
      [3.1, 'heavy', 5, 0.45],
      [3.32, 'light', 5, 0.42],
      [3.58, 'heavy', 6, 0.34],
      [3.8, 'light', 6, 0.3],
      [4.06, 'heavy', 7, 0.24],
    ].forEach(([at, kind, idx, amp]) => {
      triggerSteamStroke(
        at as number,
        kind as 'heavy' | 'light',
        idx as number,
        amp as number
      );
    });

    // 2. Two lush multi-pipe brass steam whistle blasts ("CHOO... CHOOOOO!")
    // Warm D-major / sixth brass chime chord (C#4, E4/F#4, A4, C#5, F#5 flavor -> classic F#m7/D6 rail chime)
    const whistleVoices: Array<{ freq: number; gain: number; type: OscillatorType; detuneCents: number }> = [
      { freq: 277.18, gain: 0.3, type: 'triangle', detuneCents: -4 }, // C#4 deep steam chest body
      { freq: 369.99, gain: 0.4, type: 'triangle', detuneCents: 2 },  // F#4 fundamental
      { freq: 466.16, gain: 0.32, type: 'sine', detuneCents: -3 },     // A#4
      { freq: 554.37, gain: 0.25, type: 'triangle', detuneCents: 4 },  // C#5
      { freq: 739.99, gain: 0.14, type: 'sine', detuneCents: -2 },     // F#5 top sheen
    ];

    const blasts: Array<{ start: number; dur: number; peak: number }> = [
      { start: 3.16, dur: 0.64, peak: 0.11 }, // "CHOO"
      { start: 3.96, dur: 1.24, peak: 0.12 }, // "CHOOOOO!"
    ];

    blasts.forEach(({ start, dur, peak }) => {
      const t0 = now + start;
      const blastBus = ctx.createGain();
      blastBus.gain.setValueAtTime(0.0001, t0);
      blastBus.gain.linearRampToValueAtTime(peak, t0 + 0.085);
      blastBus.gain.setValueAtTime(peak * 0.94, t0 + Math.max(0.12, dur - 0.24));
      blastBus.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      // Warm resonant brass pipe lowpass
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1750, t0);
      lp.frequency.linearRampToValueAtTime(2150, t0 + 0.14);
      lp.frequency.exponentialRampToValueAtTime(1450, t0 + dur);
      lp.Q.setValueAtTime(0.85, t0);

      blastBus.connect(lp);
      lp.connect(master);

      // Gentle steam-pressure LFO vibrato (~5.1Hz)
      const vibOsc = ctx.createOscillator();
      vibOsc.type = 'sine';
      vibOsc.frequency.setValueAtTime(5.1, t0);
      const vibGain = ctx.createGain();
      vibGain.gain.setValueAtTime(3.2, t0);
      vibOsc.connect(vibGain);
      vibOsc.start(t0);
      vibOsc.stop(t0 + dur + 0.04);

      whistleVoices.forEach(({ freq, gain, type, detuneCents }) => {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.detune.setValueAtTime(detuneCents, t0);
        // Natural steam-valve pressure scoop on attack & droop on release
        osc.frequency.setValueAtTime(freq * 0.955, t0);
        osc.frequency.exponentialRampToValueAtTime(freq, t0 + 0.11);
        osc.frequency.setValueAtTime(freq, t0 + Math.max(0.14, dur - 0.2));
        osc.frequency.exponentialRampToValueAtTime(freq * 0.958, t0 + dur);

        vibGain.connect(osc.detune);

        const og = ctx.createGain();
        og.gain.setValueAtTime(gain, t0);
        osc.connect(og);
        og.connect(blastBus);
        osc.start(t0);
        osc.stop(t0 + dur + 0.03);
      });

      // Textured rushing steam breath riding each whistle blast
      const air = ctx.createBufferSource();
      air.buffer = this.linenNoiseBuffer!;
      const airBp = ctx.createBiquadFilter();
      airBp.type = 'bandpass';
      airBp.frequency.setValueAtTime(1550, t0);
      airBp.Q.setValueAtTime(1.85, t0);
      const airG = ctx.createGain();
      airG.gain.setValueAtTime(0.0001, t0);
      airG.gain.linearRampToValueAtTime(0.042, t0 + 0.065);
      airG.gain.setValueAtTime(0.036, t0 + Math.max(0.1, dur - 0.18));
      airG.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      air.connect(airBp);
      airBp.connect(airG);
      airG.connect(master);
      air.start(t0, Math.random() * 0.6, dur + 0.03);
    });

    // 3. Warm brass locomotive bell ding-ding as the train glides past the station
    const bellHits = [4.95, 5.42];
    bellHits.forEach((offset, idx) => {
      const tb = now + offset;
      const partials: Array<[number, number, number]> = [
        [987.77, 0.055, 0.72],
        [1975.53, 0.028, 0.48],
        [2637.02, 0.015, 0.3],
      ];
      partials.forEach(([freq, amp, decay]) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, tb);
        const bg = ctx.createGain();
        bg.gain.setValueAtTime(0.0001, tb);
        bg.gain.linearRampToValueAtTime(amp * (idx === 1 ? 0.84 : 1), tb + 0.004);
        bg.gain.exponentialRampToValueAtTime(0.0001, tb + decay);
        osc.connect(bg);
        bg.connect(master);
        osc.start(tb);
        osc.stop(tb + decay + 0.03);
      });
    });

    // 4. Final unhurried boiler pressure-release hiss
    const hissStart = now + 5.05;
    const hissDur = 1.25;
    const hiss = ctx.createBufferSource();
    hiss.buffer = this.linenNoiseBuffer;
    const hissBp = ctx.createBiquadFilter();
    hissBp.type = 'bandpass';
    hissBp.frequency.setValueAtTime(2400, hissStart);
    hissBp.frequency.exponentialRampToValueAtTime(1450, hissStart + hissDur);
    hissBp.Q.setValueAtTime(0.75, hissStart);
    const hissG = ctx.createGain();
    hissG.gain.setValueAtTime(0.0001, hissStart);
    hissG.gain.linearRampToValueAtTime(0.055, hissStart + 0.12);
    hissG.gain.exponentialRampToValueAtTime(0.0001, hissStart + hissDur);
    hiss.connect(hissBp);
    hissBp.connect(hissG);
    hissG.connect(master);
    hiss.start(hissStart, 0.15, hissDur + 0.05);

    window.setTimeout(() => {
      try {
        warmShaper.disconnect();
        master.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    }, 6600);
  }

  /**
   * Triumphant Da Vinci parlor finale audio: whistling firework ascents, warm aerial
   * gunpowder booms with stereo golden crackle tails, and a rich brass chime fanfare.
   */
  public playChampionFireworks() {
    const ctx = this.ensureContext();
    if (!ctx || !this.linenNoiseBuffer || !this.crispNoiseBuffer) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.92, now);
    const cleanup = this.routeBinaural(ctx, master, 0, 0.96);

    // 1. Warm triumphant brass & bell fanfare chord progression (D4 -> A4 -> D5 bloom)
    const fanfareNotes: Array<{ at: number; freqs: number[]; dur: number; peak: number }> = [
      { at: 0.04, freqs: [293.66, 440.0], dur: 0.36, peak: 0.085 },
      { at: 0.24, freqs: [369.99, 554.37], dur: 0.38, peak: 0.09 },
      { at: 0.45, freqs: [440.0, 587.33], dur: 0.44, peak: 0.095 },
      { at: 0.68, freqs: [293.66, 369.99, 440.0, 587.33, 880.0], dur: 1.85, peak: 0.11 },
    ];

    fanfareNotes.forEach(({ at, freqs, dur, peak }) => {
      const t0 = now + at;
      const bus = ctx.createGain();
      bus.gain.setValueAtTime(0.0001, t0);
      bus.gain.linearRampToValueAtTime(peak, t0 + 0.04);
      bus.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400, t0);
      lp.frequency.exponentialRampToValueAtTime(1400, t0 + dur);
      bus.connect(lp);
      lp.connect(master);

      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f * 0.992, t0);
        osc.frequency.exponentialRampToValueAtTime(f, t0 + 0.045);
        const og = ctx.createGain();
        og.gain.setValueAtTime(idx === 0 ? 0.42 : 0.26 / Math.sqrt(idx + 1), t0);
        osc.connect(og);
        og.connect(bus);
        osc.start(t0);
        osc.stop(t0 + dur + 0.04);
      });
    });

    // 2. Staggered aerial rockets: whistle up -> chest boom -> crackling shimmer stars
    const rockets: Array<{ launchAt: number; pan: number; pitch: number }> = [
      { launchAt: 0.1, pan: -0.52, pitch: 1.0 },
      { launchAt: 0.72, pan: 0.48, pitch: 1.14 },
      { launchAt: 1.38, pan: -0.15, pitch: 0.92 },
      { launchAt: 2.1, pan: 0.28, pitch: 1.08 },
    ];

    rockets.forEach(({ launchAt, pan, pitch }, idx) => {
      const tLaunch = now + launchAt;
      const tBurst = tLaunch + 0.34;
      const rGain = ctx.createGain();
      rGain.gain.setValueAtTime(0.95, tLaunch);
      const rClean = this.routeBinaural(ctx, rGain, pan, 0.95);

      // Whistling skyrocket ascent
      const whistle = ctx.createOscillator();
      whistle.type = 'sine';
      whistle.frequency.setValueAtTime(420 * pitch, tLaunch);
      whistle.frequency.exponentialRampToValueAtTime(1280 * pitch, tBurst - 0.02);
      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0.0001, tLaunch);
      wg.gain.linearRampToValueAtTime(0.028, tLaunch + 0.06);
      wg.gain.exponentialRampToValueAtTime(0.0001, tBurst);
      whistle.connect(wg);
      wg.connect(rGain);
      whistle.start(tLaunch);
      whistle.stop(tBurst + 0.02);

      // Aerial shell low-end thump
      const boom = ctx.createOscillator();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(102 * pitch, tBurst);
      boom.frequency.exponentialRampToValueAtTime(36, tBurst + 0.26);
      const boomG = ctx.createGain();
      boomG.gain.setValueAtTime(0.0001, tBurst);
      boomG.gain.linearRampToValueAtTime(0.18, tBurst + 0.012);
      boomG.gain.exponentialRampToValueAtTime(0.0001, tBurst + 0.34);
      boom.connect(boomG);
      boomG.connect(rGain);
      boom.start(tBurst);
      boom.stop(tBurst + 0.38);

      // Broad gunpowder burst bloom
      const burstSrc = ctx.createBufferSource();
      burstSrc.buffer = this.linenNoiseBuffer!;
      const burstBp = ctx.createBiquadFilter();
      burstBp.type = 'bandpass';
      burstBp.frequency.setValueAtTime(840, tBurst);
      burstBp.frequency.exponentialRampToValueAtTime(240, tBurst + 0.45);
      burstBp.Q.setValueAtTime(0.75, tBurst);
      const burstG = ctx.createGain();
      burstG.gain.setValueAtTime(0.0001, tBurst);
      burstG.gain.linearRampToValueAtTime(0.14, tBurst + 0.016);
      burstG.gain.exponentialRampToValueAtTime(0.0001, tBurst + 0.48);
      burstSrc.connect(burstBp);
      burstBp.connect(burstG);
      burstG.connect(rGain);
      burstSrc.start(tBurst, (idx * 0.27) % 1.1, 0.52);

      // Shimmering glitter crackle sparks
      for (let s = 0; s < 5; s += 1) {
        const ts = tBurst + 0.14 + s * 0.085;
        const crk = ctx.createBufferSource();
        crk.buffer = this.crispNoiseBuffer!;
        const crkHp = ctx.createBiquadFilter();
        crkHp.type = 'bandpass';
        crkHp.frequency.setValueAtTime(2600 + s * 620, ts);
        crkHp.Q.setValueAtTime(2.6, ts);
        const crkG = ctx.createGain();
        crkG.gain.setValueAtTime(0.0001, ts);
        crkG.gain.linearRampToValueAtTime(0.042 - s * 0.005, ts + 0.005);
        crkG.gain.exponentialRampToValueAtTime(0.0001, ts + 0.075);
        crk.connect(crkHp);
        crkHp.connect(crkG);
        crkG.connect(rGain);
        crk.start(ts, ((idx + s) * 0.13) % 0.65, 0.09);
      }

      window.setTimeout(() => {
        try {
          rGain.disconnect();
        } catch {
          // Ignore
        }
        rClean();
      }, (launchAt + 1.6) * 1000);
    });

    window.setTimeout(() => {
      try {
        master.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    }, 4500);
  }

  /**
   * Gentle, warm antique-brass harmonic chime for 9-Card Golf column cancellations.
   */
  public playBrassChime(pan = 0) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.46, now + 0.012);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
    const cleanup = this.routeBinaural(ctx, master, pan, 0.92);

    // Warm resonant triad harmonics (D5 + A5 + F#6 shimmer)
    const notes: Array<{ freq: number; delay: number; gain: number; decay: number }> = [
      { freq: 587.33, delay: 0, gain: 0.16, decay: 0.72 },
      { freq: 880.0, delay: 0.055, gain: 0.13, decay: 0.78 },
      { freq: 1479.98, delay: 0.11, gain: 0.07, decay: 0.62 },
    ];

    for (const n of notes) {
      const start = now + n.delay;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, start);

      const overtone = ctx.createOscillator();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(n.freq * 2.01, start);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(n.gain, start + 0.008);
      env.gain.exponentialRampToValueAtTime(0.0001, start + n.decay);

      const overEnv = ctx.createGain();
      overEnv.gain.setValueAtTime(0.0001, start);
      overEnv.gain.linearRampToValueAtTime(n.gain * 0.18, start + 0.006);
      overEnv.gain.exponentialRampToValueAtTime(0.0001, start + n.decay * 0.42);

      osc.connect(env);
      overtone.connect(overEnv);
      env.connect(master);
      overEnv.connect(master);

      osc.start(start);
      osc.stop(start + n.decay + 0.04);
      overtone.start(start);
      overtone.stop(start + n.decay * 0.5);
    }

    window.setTimeout(() => {
      try {
        master.disconnect();
      } catch {
        // Ignore
      }
      cleanup();
    }, 1200);
  }
}

export const soundEngine = new TactileSoundEngine();
