import type { SoundEventKind, SoundStyle } from '../types';
import {
  normalizeVolume,
  pickVariationIndex,
  resolveSoundEvent,
  type SoundPreferences,
} from './soundConfig';

interface AudioGraph {
  ctx: AudioContext;
  masterGain: GainNode;
  compressor: DynamicsCompressorNode;
  shortNoise: AudioBuffer;
  slideNoise: AudioBuffer;
}

let graph: AudioGraph | null = null;
let lastVariationIndex = -1;
let lastPlayedAt = 0;

function createNoiseBuffer(ctx: AudioContext, durationSec: number, decay: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const env = Math.pow(1 - i / length, decay);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  return buffer;
}

function getAudioGraph(): AudioGraph | null {
  if (typeof window === 'undefined') return null;
  if (!graph) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;

    const ctx = new AudioContextClass();
    const compressor = ctx.createDynamicsCompressor();
    // Prevent overlapping rapid keypresses from clipping or jumping in loudness
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(12, ctx.currentTime);
    compressor.ratio.setValueAtTime(6, ctx.currentTime);
    compressor.attack.setValueAtTime(0.002, ctx.currentTime);
    compressor.release.setValueAtTime(0.09, ctx.currentTime);

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.7, ctx.currentTime);

    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    graph = {
      ctx,
      masterGain,
      compressor,
      shortNoise: createNoiseBuffer(ctx, 0.06, 3.2),
      slideNoise: createNoiseBuffer(ctx, 0.19, 1.4),
    };
  }

  if (graph.ctx.state === 'suspended') {
    graph.ctx.resume().catch(() => {});
  }
  return graph;
}

/**
 * Unlock audio strictly from a user interaction gesture (click/keydown).
 * Safe to call repeatedly; never plays audible output.
 */
export function unlockAudio(): void {
  getAudioGraph();
}

function playNoiseBurst(
  g: AudioGraph,
  buffer: AudioBuffer,
  time: number,
  duration: number,
  filterType: BiquadFilterType,
  freq: number,
  q: number,
  gainPeak: number,
  freqEnd?: number
): void {
  const src = g.ctx.createBufferSource();
  src.buffer = buffer;

  const filter = g.ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(freq, time);
  if (freqEnd !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, freqEnd), time + duration);
  }
  filter.Q.setValueAtTime(q, time);

  const env = g.ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(gainPeak, time + 0.002);
  env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  src.connect(filter);
  filter.connect(env);
  env.connect(g.compressor);

  src.start(time);
  src.stop(time + duration + 0.008);
}

function playTone(
  g: AudioGraph,
  type: OscillatorType,
  time: number,
  duration: number,
  freqStart: number,
  freqEnd: number,
  gainPeak: number
): void {
  const osc = g.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, time);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), time + duration);
  }

  const env = g.ctx.createGain();
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(gainPeak, time + 0.003);
  env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(env);
  env.connect(g.compressor);

  osc.start(time);
  osc.stop(time + duration + 0.01);
}

const TYPEWRITER_KEY_VARIANTS = [
  { clickFreq: 2650, thumpFreq: 172, metallic: 1980, gain: 0.28 },
  { clickFreq: 3050, thumpFreq: 194, metallic: 2140, gain: 0.25 },
  { clickFreq: 2420, thumpFreq: 158, metallic: 1840, gain: 0.27 },
  { clickFreq: 3280, thumpFreq: 208, metallic: 2290, gain: 0.24 },
  { clickFreq: 2820, thumpFreq: 182, metallic: 2060, gain: 0.26 },
];

const MECHANICAL_KEY_VARIANTS = [
  { clickFreq: 3750, thockFreq: 190, gain: 0.24 },
  { clickFreq: 4050, thockFreq: 212, gain: 0.22 },
  { clickFreq: 3450, thockFreq: 176, gain: 0.25 },
  { clickFreq: 4250, thockFreq: 225, gain: 0.21 },
  { clickFreq: 3620, thockFreq: 198, gain: 0.23 },
];

const SOFT_KEY_VARIANTS = [
  { filterFreq: 1220, bodyFreq: 145, gain: 0.14 },
  { filterFreq: 1380, bodyFreq: 162, gain: 0.13 },
  { filterFreq: 1120, bodyFreq: 134, gain: 0.14 },
  { filterFreq: 1490, bodyFreq: 170, gain: 0.12 },
];

function synthesizeTypewriter(g: AudioGraph, kind: SoundEventKind, now: number): void {
  if (kind === 'key') {
    const idx = pickVariationIndex(TYPEWRITER_KEY_VARIANTS.length, lastVariationIndex);
    lastVariationIndex = idx;
    const v = TYPEWRITER_KEY_VARIANTS[idx];
    const pitchJitter = 0.97 + Math.random() * 0.06;

    // Sharp steel typebar strike against paper/ribbon
    playNoiseBurst(g, g.shortNoise, now, 0.028, 'bandpass', v.clickFreq * pitchJitter, 1.4, v.gain);
    // Wooden/rubber platen impact thump
    playTone(g, 'triangle', now, 0.042, v.thumpFreq * pitchJitter, 68, 0.22);
    // Subtle metallic spring ring
    playTone(g, 'sine', now + 0.002, 0.026, v.metallic * pitchJitter, v.metallic * 0.92, 0.032);
    return;
  }

  if (kind === 'space') {
    const jitter = 0.96 + Math.random() * 0.08;
    playNoiseBurst(g, g.shortNoise, now, 0.048, 'bandpass', 1420 * jitter, 1.0, 0.26);
    playTone(g, 'triangle', now, 0.062, 118 * jitter, 52, 0.30);
    return;
  }

  if (kind === 'enter') {
    // Subtle mechanical carriage slide ratchet
    playNoiseBurst(g, g.slideNoise, now, 0.115, 'bandpass', 980, 1.8, 0.18, 1780);
    playTone(g, 'triangle', now, 0.052, 145, 62, 0.24);
    // Classic brass carriage return bell ding
    const bellStart = now + 0.055;
    playTone(g, 'sine', bellStart, 0.42, 1318.5, 1310, 0.14);
    playTone(g, 'sine', bellStart, 0.28, 2637, 2620, 0.045);
    return;
  }

  if (kind === 'backspace') {
    const jitter = 0.97 + Math.random() * 0.06;
    playNoiseBurst(g, g.shortNoise, now, 0.032, 'bandpass', 1850 * jitter, 1.5, 0.19);
    playTone(g, 'triangle', now, 0.038, 132 * jitter, 76, 0.16);
    return;
  }

  if (kind === 'tab') {
    // Quick crisp double-step lever release
    playNoiseBurst(g, g.shortNoise, now, 0.022, 'bandpass', 2400, 1.6, 0.19);
    playTone(g, 'triangle', now, 0.03, 185, 92, 0.14);
    playNoiseBurst(g, g.shortNoise, now + 0.032, 0.026, 'bandpass', 2950, 1.8, 0.16);
    playTone(g, 'triangle', now + 0.032, 0.032, 220, 108, 0.12);
    return;
  }

  if (kind === 'error') {
    // Gentle muted dull wood-knock error feedback
    playTone(g, 'triangle', now, 0.095, 155, 94, 0.19);
    playNoiseBurst(g, g.shortNoise, now, 0.04, 'lowpass', 620, 0.9, 0.12);
    return;
  }

  if (kind === 'complete') {
    // Warm vintage brass desk-bell arpeggio
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const t = now + idx * 0.075;
      playTone(g, 'sine', t, 0.52, freq, freq * 0.996, 0.11);
      playTone(g, 'sine', t, 0.25, freq * 2, freq * 1.99, 0.025);
    });
  }
}

function synthesizeMechanical(g: AudioGraph, kind: SoundEventKind, now: number): void {
  if (kind === 'key') {
    const idx = pickVariationIndex(MECHANICAL_KEY_VARIANTS.length, lastVariationIndex);
    lastVariationIndex = idx;
    const v = MECHANICAL_KEY_VARIANTS[idx];
    const pitchJitter = 0.96 + Math.random() * 0.08;

    // Tactile switch snap
    playNoiseBurst(g, g.shortNoise, now, 0.018, 'highpass', v.clickFreq * pitchJitter, 1.2, v.gain);
    // PBT keycap bottom-out thock
    playTone(g, 'triangle', now + 0.004, 0.045, v.thockFreq * pitchJitter, 82, 0.21);
    return;
  }

  if (kind === 'space') {
    const jitter = 0.96 + Math.random() * 0.08;
    playNoiseBurst(g, g.shortNoise, now, 0.026, 'bandpass', 1800 * jitter, 1.1, 0.21);
    playTone(g, 'sine', now, 0.068, 112 * jitter, 58, 0.29);
    return;
  }

  if (kind === 'enter') {
    playNoiseBurst(g, g.shortNoise, now, 0.024, 'highpass', 3200, 1.0, 0.22);
    playTone(g, 'triangle', now, 0.072, 134, 62, 0.28);
    playTone(g, 'sine', now + 0.02, 0.24, 880, 872, 0.08);
    return;
  }

  if (kind === 'backspace') {
    playNoiseBurst(g, g.shortNoise, now, 0.02, 'bandpass', 2500, 1.3, 0.16);
    playTone(g, 'triangle', now, 0.036, 152, 92, 0.14);
    return;
  }

  if (kind === 'tab') {
    playNoiseBurst(g, g.shortNoise, now, 0.018, 'highpass', 3400, 1.2, 0.17);
    playTone(g, 'triangle', now, 0.032, 200, 100, 0.14);
    playNoiseBurst(g, g.shortNoise, now + 0.028, 0.016, 'bandpass', 2900, 1.2, 0.13);
    return;
  }

  if (kind === 'error') {
    playTone(g, 'sine', now, 0.085, 190, 115, 0.16);
    playTone(g, 'triangle', now + 0.01, 0.07, 135, 92, 0.1);
    return;
  }

  if (kind === 'complete') {
    [587.33, 739.99, 880, 1174.66].forEach((freq, idx) => {
      playTone(g, 'triangle', now + idx * 0.07, 0.4, freq, freq, 0.09);
    });
  }
}

function synthesizeSoft(g: AudioGraph, kind: SoundEventKind, now: number): void {
  if (kind === 'key') {
    const idx = pickVariationIndex(SOFT_KEY_VARIANTS.length, lastVariationIndex);
    lastVariationIndex = idx;
    const v = SOFT_KEY_VARIANTS[idx];
    const jitter = 0.96 + Math.random() * 0.08;

    playNoiseBurst(g, g.shortNoise, now, 0.024, 'lowpass', v.filterFreq * jitter, 0.8, v.gain);
    playTone(g, 'sine', now, 0.032, v.bodyFreq * jitter, 76, 0.09);
    return;
  }

  if (kind === 'space') {
    playNoiseBurst(g, g.shortNoise, now, 0.034, 'lowpass', 880, 0.7, 0.14);
    playTone(g, 'sine', now, 0.048, 108, 60, 0.13);
    return;
  }

  if (kind === 'enter') {
    playNoiseBurst(g, g.shortNoise, now, 0.036, 'lowpass', 1050, 0.75, 0.15);
    playTone(g, 'sine', now, 0.055, 128, 70, 0.14);
    playTone(g, 'sine', now + 0.018, 0.22, 659.25, 656, 0.05);
    return;
  }

  if (kind === 'backspace') {
    playNoiseBurst(g, g.shortNoise, now, 0.02, 'lowpass', 950, 0.8, 0.1);
    return;
  }

  if (kind === 'tab') {
    playNoiseBurst(g, g.shortNoise, now, 0.02, 'lowpass', 1200, 0.8, 0.1);
    playNoiseBurst(g, g.shortNoise, now + 0.03, 0.02, 'lowpass', 1350, 0.8, 0.08);
    return;
  }

  if (kind === 'error') {
    playTone(g, 'sine', now, 0.09, 175, 122, 0.11);
    return;
  }

  if (kind === 'complete') {
    [440, 554.37, 659.25].forEach((freq, idx) => {
      playTone(g, 'sine', now + idx * 0.085, 0.48, freq, freq, 0.075);
    });
  }
}

/**
 * Play a synthesized typing sound immediately synchronized with the keypress.
 * Respects user preferences, browser autoplay gating, and overlapping loudness compression.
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

  const g = getAudioGraph();
  if (!g) return;

  const now = g.ctx.currentTime;
  const gainValue = normalizeVolume(effectivePrefs.soundVolume);

  // Subtle throttling against ultra-dense synthetic double events within 6ms
  if (resolved !== 'complete' && resolved !== 'error' && now - lastPlayedAt < 0.006) {
    return;
  }
  lastPlayedAt = now;

  // Apply master volume smoothly
  g.masterGain.gain.setTargetAtTime(gainValue, now, 0.01);

  if (effectivePrefs.soundStyle === 'typewriter') {
    synthesizeTypewriter(g, resolved, now);
  } else if (effectivePrefs.soundStyle === 'mechanical') {
    synthesizeMechanical(g, resolved, now);
  } else if (effectivePrefs.soundStyle === 'soft') {
    synthesizeSoft(g, resolved, now);
  }
}
