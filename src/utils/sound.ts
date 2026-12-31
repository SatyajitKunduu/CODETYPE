import type { SoundEventKind, SoundStyle } from '../types';
import {
  DEFAULT_SOUND_STYLE,
  normalizeVolume,
  pickVariationIndex,
  resolveSoundEvent,
  type SoundPreferences,
} from './soundConfig';

type AudibleStyle = Exclude<SoundStyle, 'silent'>;

interface PrebakedStyleBank {
  key: AudioBuffer[];
  shift: AudioBuffer[];
  space: AudioBuffer[];
  enter: AudioBuffer[];
  backspace: AudioBuffer[];
  tab: AudioBuffer[];
  error: AudioBuffer[];
  complete: AudioBuffer[];
}

interface AudioEngine {
  ctx: AudioContext;
  masterGain: GainNode;
  compressor: DynamicsCompressorNode;
  banks: Record<AudibleStyle, PrebakedStyleBank>;
}

let engine: AudioEngine | null = null;
const lastVariationByKey = new Map<string, number>();
let lastPlayedAt = 0;

/** Simple deterministic-feeling seeded PRNG for clean repeatable buffer baking */
function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

/** One-pole lowpass + highpass shaping helper for natural mechanical transients */
function addFilteredNoiseImpulse(
  out: Float32Array,
  sampleRate: number,
  startSec: number,
  durSec: number,
  amp: number,
  lpFreq: number,
  hpFreq: number,
  decayExp: number,
  rng: () => number
): void {
  const start = Math.floor(startSec * sampleRate);
  const len = Math.max(1, Math.floor(durSec * sampleRate));
  const rcLp = 1 / (2 * Math.PI * lpFreq);
  const dt = 1 / sampleRate;
  const alphaLp = dt / (rcLp + dt);

  const rcHp = 1 / (2 * Math.PI * hpFreq);
  const alphaHp = rcHp / (rcHp + dt);

  let lp = 0;
  let hp = 0;
  let prevIn = 0;

  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= out.length) continue;
    const t = i / len;
    const attack = Math.min(1, i / Math.max(1, Math.floor(sampleRate * 0.0008)));
    const env = attack * Math.pow(1 - t, decayExp);
    const white = rng() * 2 - 1;

    lp = lp + alphaLp * (white - lp);
    hp = alphaHp * (hp + lp - prevIn);
    prevIn = lp;
    out[idx] += hp * env * amp;
  }
}

/** Damped body/housing resonance (warm mid-band, zero excessive sub-bass) */
function addDampedBody(
  out: Float32Array,
  sampleRate: number,
  startSec: number,
  durSec: number,
  amp: number,
  fStart: number,
  fEnd: number,
  decayExp: number,
  secondHarmonic = 0
): void {
  const start = Math.floor(startSec * sampleRate);
  const len = Math.max(1, Math.floor(durSec * sampleRate));
  let phase = 0;
  let phase2 = 0;

  for (let i = 0; i < len; i++) {
    const idx = start + i;
    if (idx < 0 || idx >= out.length) continue;
    const t = i / len;
    const attack = Math.min(1, i / Math.max(1, Math.floor(sampleRate * 0.0012)));
    const env = attack * Math.pow(1 - t, decayExp);
    const freq = fStart + (fEnd - fStart) * Math.pow(t, 0.55);
    phase += (2 * Math.PI * freq) / sampleRate;
    phase2 += (2 * Math.PI * freq * 1.97) / sampleRate;
    const sample = Math.sin(phase) + Math.sin(phase2) * secondHarmonic;
    out[idx] += sample * env * amp;
  }
}

/** Gentle peak normalization to keep every key sample clean and balanced */
function normalizeBufferData(data: Float32Array, targetPeak: number): void {
  let max = 0;
  for (let i = 0; i < data.length; i++) {
    const abs = Math.abs(data[i]);
    if (abs > max) max = abs;
  }
  if (max < 0.0001) return;
  const scale = targetPeak / max;
  for (let i = 0; i < data.length; i++) {
    data[i] *= scale;
  }
}

function makeBuffer(ctx: AudioContext, durSec: number, render: (data: Float32Array, sr: number) => void): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.max(1, Math.floor(sr * durSec));
  const buffer = ctx.createBuffer(1, len, sr);
  render(buffer.getChannelData(0), sr);
  return buffer;
}

interface SwitchProfile {
  keyClickHp: number;
  keyClickLp: number;
  keyClickAmp: number;
  keyClickDur: number;
  keyBodyStart: number;
  keyBodyEnd: number;
  keyBodyAmp: number;
  keyHarmonic: number;
  upstrokeAmp: number;
  upstrokeDelay: number;
  targetPeak: number;
}

const STYLE_PROFILES: Record<AudibleStyle, SwitchProfile> = {
  // Balanced premium tactile workstation switch (lubed PBT housing, crisp clean stem)
  mechanical: {
    keyClickHp: 1850,
    keyClickLp: 5400,
    keyClickAmp: 0.72,
    keyClickDur: 0.015,
    keyBodyStart: 390,
    keyBodyEnd: 175,
    keyBodyAmp: 0.42,
    keyHarmonic: 0.14,
    upstrokeAmp: 0.22,
    upstrokeDelay: 0.032,
    targetPeak: 0.78,
  },
  // Cushioned, quiet linear mechanical keyboard for late-night sessions
  soft: {
    keyClickHp: 950,
    keyClickLp: 2700,
    keyClickAmp: 0.48,
    keyClickDur: 0.018,
    keyBodyStart: 275,
    keyBodyEnd: 145,
    keyBodyAmp: 0.34,
    keyHarmonic: 0.06,
    upstrokeAmp: 0.11,
    upstrokeDelay: 0.038,
    targetPeak: 0.52,
  },
  // Crisp click-jacket mechanical switch with articulate tactile leaf snap
  clicky: {
    keyClickHp: 2650,
    keyClickLp: 7400,
    keyClickAmp: 0.92,
    keyClickDur: 0.012,
    keyBodyStart: 485,
    keyBodyEnd: 210,
    keyBodyAmp: 0.36,
    keyHarmonic: 0.22,
    upstrokeAmp: 0.3,
    upstrokeDelay: 0.029,
    targetPeak: 0.84,
  },
};

function bakeStyleBank(ctx: AudioContext, style: AudibleStyle, seedBase: number): PrebakedStyleBank {
  const p = STYLE_PROFILES[style];
  const isClicky = style === 'clicky';
  const isSoft = style === 'soft';

  // 1. Normal character keys (6 distinct subtle variations)
  const key = Array.from({ length: 6 }, (_, i) => {
    const rng = makeRng(seedBase + 101 * (i + 1));
    const jitter = 0.91 + i * 0.038;
    return makeBuffer(ctx, 0.075, (d, sr) => {
      // Crisp stem contact transient
      addFilteredNoiseImpulse(
        d, sr, 0, p.keyClickDur, p.keyClickAmp,
        p.keyClickLp * jitter, p.keyClickHp * jitter, 3.1, rng
      );
      if (isClicky) {
        // Crisp tactile click-leaf snap 1.6ms later
        addFilteredNoiseImpulse(d, sr, 0.0016, 0.006, 0.55, 8200, 3400, 2.8, rng);
      }
      // Clean mid-range PBT keycap bottom-out resonance (no heavy bass boom)
      addDampedBody(
        d, sr, 0.001, 0.034, p.keyBodyAmp,
        p.keyBodyStart * jitter, p.keyBodyEnd * jitter, 2.7, p.keyHarmonic
      );
      // Subtle top-out keycap return click
      addFilteredNoiseImpulse(
        d, sr, p.upstrokeDelay + (rng() * 0.006), 0.011, p.upstrokeAmp,
        p.keyClickLp * 0.85, p.keyClickHp * 0.9, 2.9, rng
      );
      normalizeBufferData(d, p.targetPeak * (0.94 + (i % 3) * 0.03));
    });
  });

  // 2. Shift combinations (3 tauter, slightly brighter stabilized key variations)
  const shift = Array.from({ length: 3 }, (_, i) => {
    const rng = makeRng(seedBase + 2000 + 131 * (i + 1));
    const jitter = 0.95 + i * 0.045;
    return makeBuffer(ctx, 0.08, (d, sr) => {
      // Subtle modifier stabilizer preload click
      addFilteredNoiseImpulse(
        d, sr, 0, 0.009, p.keyClickAmp * 0.42,
        p.keyClickLp * 1.15 * jitter, p.keyClickHp * 1.25 * jitter, 3.4, rng
      );
      // Crisp shifted alpha/symbol actuation slightly tighter in pitch
      addFilteredNoiseImpulse(
        d, sr, 0.003, p.keyClickDur * 0.95, p.keyClickAmp * 1.05,
        p.keyClickLp * 1.18 * jitter, p.keyClickHp * 1.18 * jitter, 3.0, rng
      );
      if (isClicky) {
        addFilteredNoiseImpulse(d, sr, 0.0044, 0.0065, 0.58, 8600, 3800, 2.8, rng);
      }
      addDampedBody(
        d, sr, 0.003, 0.036, p.keyBodyAmp * 0.95,
        p.keyBodyStart * 1.12 * jitter, p.keyBodyEnd * 1.08 * jitter, 2.6, p.keyHarmonic * 1.1
      );
      addFilteredNoiseImpulse(
        d, sr, p.upstrokeDelay + 0.005, 0.011, p.upstrokeAmp * 0.9,
        p.keyClickLp * 0.95, p.keyClickHp * 1.05, 2.9, rng
      );
      normalizeBufferData(d, p.targetPeak * 0.98);
    });
  });

  // 3. Spacebar (3 wider, warmer stabilized hollow keycap sounds — controlled bass)
  const space = Array.from({ length: 3 }, (_, i) => {
    const rng = makeRng(seedBase + 3000 + 157 * (i + 1));
    const jitter = 0.96 + i * 0.04;
    return makeBuffer(ctx, 0.095, (d, sr) => {
      addFilteredNoiseImpulse(
        d, sr, 0, 0.022, p.keyClickAmp * 0.78,
        p.keyClickLp * 0.62 * jitter, p.keyClickHp * 0.58 * jitter, 2.8, rng
      );
      // Subtle dual stabilizer wire tick
      addFilteredNoiseImpulse(d, sr, 0.0025, 0.009, isSoft ? 0.12 : 0.25, 3600, 1400, 3.0, rng);
      // Controlled warm PBT cavity thock (keeps low end tasteful around 135–265Hz)
      addDampedBody(
        d, sr, 0.001, 0.052, p.keyBodyAmp * 1.18,
        (isSoft ? 205 : isClicky ? 265 : 240) * jitter,
        125 * jitter,
        2.5,
        0.16
      );
      addFilteredNoiseImpulse(
        d, sr, 0.044, 0.014, p.upstrokeAmp * 0.85,
        2800, 900, 2.8, rng
      );
      normalizeBufferData(d, Math.min(0.86, p.targetPeak * 1.04));
    });
  });

  // 4. Enter key (2 authoritative, clean stabilized return clicks with subtle harmonic warmth)
  const enter = Array.from({ length: 2 }, (_, i) => {
    const rng = makeRng(seedBase + 4000 + 193 * (i + 1));
    const jitter = 0.97 + i * 0.05;
    return makeBuffer(ctx, 0.115, (d, sr) => {
      addFilteredNoiseImpulse(
        d, sr, 0, 0.02, p.keyClickAmp * 0.9,
        p.keyClickLp * 0.8 * jitter, p.keyClickHp * 0.72 * jitter, 2.9, rng
      );
      if (isClicky) {
        addFilteredNoiseImpulse(d, sr, 0.0018, 0.008, 0.62, 7600, 3100, 2.6, rng);
      }
      addDampedBody(
        d, sr, 0.001, 0.055, p.keyBodyAmp * 1.12,
        (isSoft ? 235 : 295) * jitter,
        142 * jitter,
        2.4,
        0.2
      );
      // Subtle crisp confirmation micro-ping (very soft, modern workstation feel)
      addDampedBody(
        d, sr, 0.016, 0.075, isSoft ? 0.04 : 0.065,
        isClicky ? 987.77 : 783.99,
        isClicky ? 984 : 780,
        2.8,
        0.0
      );
      addFilteredNoiseImpulse(d, sr, 0.046, 0.013, p.upstrokeAmp * 0.8, 3200, 1100, 2.9, rng);
      normalizeBufferData(d, Math.min(0.88, p.targetPeak * 1.06));
    });
  });

  // 5. Backspace (2 shorter, drier damped taps distinct from Space and normal keys)
  const backspace = Array.from({ length: 2 }, (_, i) => {
    const rng = makeRng(seedBase + 5000 + 211 * (i + 1));
    const jitter = 0.96 + i * 0.06;
    return makeBuffer(ctx, 0.068, (d, sr) => {
      addFilteredNoiseImpulse(
        d, sr, 0, 0.014, p.keyClickAmp * 0.72,
        p.keyClickLp * 0.78 * jitter, p.keyClickHp * 0.88 * jitter, 3.5, rng
      );
      addDampedBody(
        d, sr, 0.001, 0.03, p.keyBodyAmp * 0.78,
        (isSoft ? 245 : 320) * jitter,
        165 * jitter,
        3.1,
        0.08
      );
      normalizeBufferData(d, p.targetPeak * 0.84);
    });
  });

  // 6. Tab (2 crisp double-step tactile hops)
  const tab = Array.from({ length: 2 }, (_, i) => {
    const rng = makeRng(seedBase + 6000 + 233 * (i + 1));
    const jitter = 0.97 + i * 0.05;
    return makeBuffer(ctx, 0.09, (d, sr) => {
      addFilteredNoiseImpulse(
        d, sr, 0, 0.012, p.keyClickAmp * 0.78,
        p.keyClickLp * 0.95 * jitter, p.keyClickHp * 0.95 * jitter, 3.2, rng
      );
      addDampedBody(d, sr, 0.001, 0.026, p.keyBodyAmp * 0.75, 360 * jitter, 195 * jitter, 3.0, 0.1);
      // Secondary micro-step click
      addFilteredNoiseImpulse(
        d, sr, 0.024, 0.012, p.keyClickAmp * 0.62,
        p.keyClickLp * 1.12 * jitter, p.keyClickHp * 1.12 * jitter, 3.3, rng
      );
      addDampedBody(d, sr, 0.024, 0.028, p.keyBodyAmp * 0.6, 430 * jitter, 225 * jitter, 3.0, 0.1);
      normalizeBufferData(d, p.targetPeak * 0.92);
    });
  });

  // 7. Error (1 gentle, rounded muted double-thump — unmistakable yet non-jarring)
  const error = [
    makeBuffer(ctx, 0.13, (d, sr) => {
      const rng = makeRng(seedBase + 7001);
      addDampedBody(d, sr, 0, 0.052, 0.55, 225, 168, 2.5, 0.06);
      addFilteredNoiseImpulse(d, sr, 0, 0.018, 0.22, 1100, 320, 3.0, rng);
      addDampedBody(d, sr, 0.048, 0.068, 0.42, 178, 132, 2.3, 0.04);
      normalizeBufferData(d, isSoft ? 0.42 : 0.58);
    }),
  ];

  // 8. Exercise completion (refined warm acoustic chord chime)
  const complete = [
    makeBuffer(ctx, 0.95, (d, sr) => {
      const notes = isClicky
        ? [523.25, 659.25, 783.99, 987.77, 1174.66]
        : [440, 554.37, 659.25, 880];
      notes.forEach((freq, idx) => {
        const start = idx * 0.068;
        addDampedBody(d, sr, start, 0.58, 0.26, freq, freq * 0.997, 2.2, 0.12);
      });
      normalizeBufferData(d, isSoft ? 0.46 : 0.64);
    }),
  ];

  return { key, shift, space, enter, backspace, tab, error, complete };
}

function ensureAudioEngine(): AudioEngine | null {
  if (typeof window === 'undefined') return null;
  if (!engine) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;

    const ctx = new AudioContextClass();
    // Gentle dynamics compressor prevents overlapping rapid typing bursts from clipping
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, ctx.currentTime);
    compressor.knee.setValueAtTime(10, ctx.currentTime);
    compressor.ratio.setValueAtTime(6, ctx.currentTime);
    compressor.attack.setValueAtTime(0.0015, ctx.currentTime);
    compressor.release.setValueAtTime(0.075, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.7, ctx.currentTime);

    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Preload all three mechanical switch banks once for zero-latency playback
    const banks: Record<AudibleStyle, PrebakedStyleBank> = {
      mechanical: bakeStyleBank(ctx, 'mechanical', 10000),
      soft: bakeStyleBank(ctx, 'soft', 20000),
      clicky: bakeStyleBank(ctx, 'clicky', 30000),
    };

    engine = { ctx, masterGain, compressor, banks };
  }

  if (engine.ctx.state === 'suspended') {
    engine.ctx.resume().catch(() => {});
  }
  return engine;
}

/**
 * Unlock audio and preload all mechanical keyboard sound buffers strictly on a user gesture.
 * Safe to call repeatedly; never plays audible output by itself.
 */
export function unlockAudio(): void {
  ensureAudioEngine();
}

/**
 * Play a preloaded mechanical keyboard sound immediately synchronized with the keypress.
 * Respects user preferences, browser autoplay rules, anti-repeat variation, and loudness compression.
 */
export function playSound(
  kind: SoundEventKind,
  prefs: SoundPreferences,
  overrideStyle?: SoundStyle
): void {
  const effectivePrefs: SoundPreferences = overrideStyle
    ? { ...prefs, soundStyle: overrideStyle }
    : prefs;
  const resolved = resolveSoundEvent(kind, effectivePrefs);
  if (!resolved) return;

  const eng = ensureAudioEngine();
  if (!eng) return;

  const now = eng.ctx.currentTime;
  const gainValue = normalizeVolume(effectivePrefs.soundVolume);

  // Subtle guard against ultra-dense duplicate synthetic events within 6ms
  if (resolved !== 'complete' && resolved !== 'error' && now - lastPlayedAt < 0.006) {
    return;
  }
  lastPlayedAt = now;

  eng.masterGain.gain.setTargetAtTime(gainValue, now, 0.006);

  const styleKey: AudibleStyle =
    effectivePrefs.soundStyle === 'silent' ? 'mechanical' : effectivePrefs.soundStyle;
  const bank = eng.banks[styleKey] ?? eng.banks.mechanical;
  const variants = bank[resolved];
  if (!variants || variants.length === 0) return;

  const mapKey = `${styleKey}:${resolved}`;
  const prevIdx = lastVariationByKey.get(mapKey) ?? -1;
  const idx = pickVariationIndex(variants.length, prevIdx);
  lastVariationByKey.set(mapKey, idx);

  const src = eng.ctx.createBufferSource();
  src.buffer = variants[idx];

  // Subtle organic micro-variation on non-musical key events so rapid typing feels alive
  if (resolved !== 'complete' && resolved !== 'error') {
    src.playbackRate.value = 0.965 + Math.random() * 0.07;
  }

  src.connect(eng.compressor);
  src.start(now);
}
