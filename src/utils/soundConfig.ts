import type { SoundEventKind, SoundStyle, UserSettings } from '../types';

export interface SoundStyleMeta {
  id: SoundStyle;
  label: string;
  description: string;
}

export const DEFAULT_SOUND_STYLE: SoundStyle = 'mechanical';

export const SOUND_STYLE_OPTIONS: SoundStyleMeta[] = [
  {
    id: 'mechanical',
    label: 'Mechanical Keyboard',
    description: 'Balanced tactile switch with crisp actuation, clean PBT body thock, and refined stabilizers.',
  },
  {
    id: 'soft',
    label: 'Soft Mechanical Keyboard',
    description: 'Cushioned, factory-lubed linear taps with warm damped acoustics for quiet focus.',
  },
  {
    id: 'clicky',
    label: 'Clicky Mechanical Keyboard',
    description: 'Snappy click-jacket switches with bright, articulate keypress feedback.',
  },
  {
    id: 'silent',
    label: 'Silent Mode',
    description: 'Complete visual focus with all keyboard sound synthesis muted.',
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

export function migrateSoundStyle(raw: unknown): SoundStyle {
  if (raw === 'mechanical' || raw === 'soft' || raw === 'clicky' || raw === 'silent') {
    return raw;
  }
  // Legacy 'typewriter' or unknown values migrate cleanly to the new Mechanical Keyboard default
  return DEFAULT_SOUND_STYLE;
}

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

  if (
    kind === 'space' ||
    kind === 'enter' ||
    kind === 'backspace' ||
    kind === 'tab' ||
    kind === 'shift'
  ) {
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
