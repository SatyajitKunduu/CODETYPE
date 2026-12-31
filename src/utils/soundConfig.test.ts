import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SOUND_STYLE,
  isSoundAudible,
  migrateSoundStyle,
  normalizeVolume,
  pickVariationIndex,
  resolveSoundEvent,
  SOUND_STYLE_OPTIONS,
  type SoundPreferences,
} from './soundConfig';

const BASE_PREFS: SoundPreferences = {
  soundEnabled: true,
  soundVolume: 70,
  soundStyle: 'mechanical',
  specialKeySounds: true,
  errorSoundEnabled: true,
  completionSoundEnabled: true,
};

test('SOUND_STYLE_OPTIONS defines Mechanical Keyboard as default with 4 styles', () => {
  assert.equal(DEFAULT_SOUND_STYLE, 'mechanical');
  assert.equal(SOUND_STYLE_OPTIONS.length, 4);
  assert.equal(SOUND_STYLE_OPTIONS[0].id, 'mechanical');
  assert.equal(SOUND_STYLE_OPTIONS[0].label, 'Mechanical Keyboard');
  assert.equal(SOUND_STYLE_OPTIONS[1].id, 'soft');
  assert.equal(SOUND_STYLE_OPTIONS[1].label, 'Soft Mechanical Keyboard');
  assert.equal(SOUND_STYLE_OPTIONS[2].id, 'clicky');
  assert.equal(SOUND_STYLE_OPTIONS[2].label, 'Clicky Mechanical Keyboard');
  assert.equal(SOUND_STYLE_OPTIONS[3].id, 'silent');
  assert.equal(SOUND_STYLE_OPTIONS[3].label, 'Silent Mode');
});

test('migrateSoundStyle migrates legacy typewriter setting to mechanical default', () => {
  assert.equal(migrateSoundStyle('typewriter'), 'mechanical');
  assert.equal(migrateSoundStyle('unknown'), 'mechanical');
  assert.equal(migrateSoundStyle(undefined), 'mechanical');
  assert.equal(migrateSoundStyle('mechanical'), 'mechanical');
  assert.equal(migrateSoundStyle('soft'), 'soft');
  assert.equal(migrateSoundStyle('clicky'), 'clicky');
  assert.equal(migrateSoundStyle('silent'), 'silent');
});

test('normalizeVolume clamps values cleanly between 0 and 1', () => {
  assert.equal(normalizeVolume(0), 0);
  assert.equal(normalizeVolume(50), 0.5);
  assert.equal(normalizeVolume(100), 1);
  assert.equal(normalizeVolume(-20), 0);
  assert.equal(normalizeVolume(140), 1);
  assert.equal(normalizeVolume(Number.NaN), 0);
});

test('isSoundAudible checks toggle, style, and volume together', () => {
  assert.equal(isSoundAudible(BASE_PREFS), true);
  assert.equal(isSoundAudible({ ...BASE_PREFS, soundStyle: 'clicky' }), true);
  assert.equal(isSoundAudible({ ...BASE_PREFS, soundStyle: 'soft' }), true);
  assert.equal(isSoundAudible({ ...BASE_PREFS, soundEnabled: false }), false);
  assert.equal(isSoundAudible({ ...BASE_PREFS, soundStyle: 'silent' }), false);
  assert.equal(isSoundAudible({ ...BASE_PREFS, soundVolume: 0 }), false);
});

test('resolveSoundEvent handles all 8 sound events including shift combinations', () => {
  assert.equal(resolveSoundEvent('key', BASE_PREFS), 'key');
  assert.equal(resolveSoundEvent('space', BASE_PREFS), 'space');
  assert.equal(resolveSoundEvent('enter', BASE_PREFS), 'enter');
  assert.equal(resolveSoundEvent('backspace', BASE_PREFS), 'backspace');
  assert.equal(resolveSoundEvent('tab', BASE_PREFS), 'tab');
  assert.equal(resolveSoundEvent('shift', BASE_PREFS), 'shift');
  assert.equal(resolveSoundEvent('error', BASE_PREFS), 'error');
  assert.equal(resolveSoundEvent('complete', BASE_PREFS), 'complete');

  assert.equal(
    resolveSoundEvent('space', { ...BASE_PREFS, specialKeySounds: false }),
    'key'
  );
  assert.equal(
    resolveSoundEvent('shift', { ...BASE_PREFS, specialKeySounds: false }),
    'key'
  );
  assert.equal(
    resolveSoundEvent('enter', { ...BASE_PREFS, specialKeySounds: false }),
    'key'
  );
  assert.equal(
    resolveSoundEvent('error', { ...BASE_PREFS, errorSoundEnabled: false }),
    null
  );
  assert.equal(
    resolveSoundEvent('complete', { ...BASE_PREFS, completionSoundEnabled: false }),
    null
  );
  assert.equal(
    resolveSoundEvent('key', { ...BASE_PREFS, soundStyle: 'silent' }),
    null
  );
});

test('pickVariationIndex never repeats previous index when count > 1', () => {
  assert.equal(pickVariationIndex(1, 0, 0.5), 0);
  assert.equal(pickVariationIndex(6, 2, 0.4), 3);
  assert.equal(pickVariationIndex(6, 5, 0.99), 0);
  assert.notEqual(pickVariationIndex(4, 1, 0.3), 1);
});
