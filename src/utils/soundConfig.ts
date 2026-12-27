import type { SoundEventKind, SoundStyle, UserSettings } from '../types';

export interface SoundStyleMeta {
  id: SoundStyle;
  label: string;
  description: string;
}

export const SOUND_STYLE_OPTIONS: SoundStyleMeta[] = [
  {
    id: 'typewriter',
    label: 'Classic Mechanical Typewriter',
    description: 'Crisp metal strike, platen thump, and vintage carriage return bell.',
  },
  {
    id: 'mechanical',
    label: 'Modern Mechanical Keyboard',
    description: 'Tactile switch snap with deep PBT keycap thock and stabilized bars.',
  },
  {
    id: 'soft',
    label: 'Soft Keyboard',
    description: 'Quiet, low-profile damped taps for calm late-night sessions.',
  },
  {
    id: 'silent',
    label: 'Silent',
    description: 'Complete visual focus with all audio synthesis muted.',
  },
];

export type SoundPreferences = Pick<
  UserSettings,
  | 'soundEnabled'
  | 'soundVolume'
  | 'soundStyle'
  | 'specialKeySounds'
  | 'errorSoundEnabled'
  | 'completionSoundEnabled'
>;

export function normalizeVolume(volumePercent: number): number {
  if (!Number.isFinite(volumePercent)) return 0;
  return Math.min(100, Math.max(0, volumePercent)) / 100;
}

export function isSoundAudible(prefs: SoundPreferences): boolean {
  return (
    prefs.soundEnabled &&
    prefs.soundStyle !== 'silent' &&
    normalizeVolume(prefs.soundVolume) > 0
  );
}

/**
 * Resolve which concrete sound event should play (or null if muted/disabled).
 */
export function resolveSoundEvent(
  kind: SoundEventKind,
  prefs: SoundPreferences
): SoundEventKind | null {
  if (!isSoundAudible(prefs)) return null;

  if (kind === 'error') {
    return prefs.errorSoundEnabled ? 'error' : null;
  }

  if (kind === 'complete') {
    return prefs.completionSoundEnabled ? 'complete' : null;
  }

  if (kind === 'space' || kind === 'enter' || kind === 'backspace' || kind === 'tab') {
    return prefs.specialKeySounds ? kind : 'key';
  }

  return 'key';
}

/**
 * Select a variation index that avoids repeating the exact previous sound consecutively.
 */
export function pickVariationIndex(
  count: number,
  previousIndex: number,
  randomValue: number = Math.random()
): number {
  if (count <= 1) return 0;
  const clamped = Math.min(0.999999, Math.max(0, randomValue));
  let idx = Math.floor(clamped * count);
  if (idx === previousIndex) {
    idx = (idx + 1) % count;
  }
  return idx;
}
