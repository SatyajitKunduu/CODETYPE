import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateUnlimitedMetrics,
  pickNextSnippet,
  UNLIMITED_DURATION_PRESETS,
  validateCustomMinutes,
} from './unlimitedEngine';

test('UNLIMITED_DURATION_PRESETS includes all 6 timed options and unlimited', () => {
  assert.deepEqual(
    UNLIMITED_DURATION_PRESETS.map((p) => p.label),
    [
      '1 Minute',
      '2 Minutes',
      '5 Minutes',
      '10 Minutes',
      '15 Minutes',
      '30 Minutes',
      'Unlimited Time',
    ]
  );
  assert.equal(UNLIMITED_DURATION_PRESETS[6].seconds, null);
});

test('validateCustomMinutes validates valid, fractional, zero, negative, and excessive input', () => {
  assert.deepEqual(validateCustomMinutes('3'), { valid: true, seconds: 180, error: null });
  assert.deepEqual(validateCustomMinutes('0.5'), { valid: true, seconds: 30, error: null });
  assert.equal(validateCustomMinutes('').valid, false);
  assert.equal(validateCustomMinutes('0').valid, false);
  assert.equal(validateCustomMinutes('-5').valid, false);
  assert.equal(validateCustomMinutes('240').valid, false);
});

test('pickNextSnippet avoids repeating recent snippets until the pool cycles', () => {
  const pool = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
  let recent: string[] = [];
  const picked: string[] = [];

  for (let i = 0; i < 4; i++) {
    const res = pickNextSnippet(pool, recent, 0);
    picked.push(res.snippet.id);
    recent = res.nextRecentIds;
  }

  assert.equal(new Set(picked).size, 4);

  // Fifth pick must not equal the immediately previous snippet
  const fifth = pickNextSnippet(pool, recent, 0);
  assert.notEqual(fifth.snippet.id, picked[picked.length - 1]);
});

test('aggregateUnlimitedMetrics combines carried snippets and active snippet accurately', () => {
  const metrics = aggregateUnlimitedMetrics({
    carried: {
      correctChars: 100,
      incorrectChars: 2,
      correctKeystrokes: 100,
      totalKeystrokes: 105,
      errors: 5,
      snippetsCompleted: 2,
    },
    currentTarget: 'return x + y;',
    currentTyped: 'return x - y;',
    elapsedSeconds: 60,
    targetDurationSeconds: 120,
  });

  assert.equal(metrics.correctChars, 112); // 100 + 12
  assert.equal(metrics.incorrectChars, 3); // 2 + 1
  assert.equal(metrics.totalCharsTyped, 115);
  assert.equal(metrics.cpm, 112);
  assert.equal(metrics.wpm, 22);
  assert.equal(metrics.accuracy, 95.2);
  assert.equal(metrics.errors, 5);
  assert.equal(metrics.timeProgressPct, 50);
  assert.equal(metrics.remainingSeconds, 60);
});

test('aggregateUnlimitedMetrics handles unlimited time mode (null duration)', () => {
  const metrics = aggregateUnlimitedMetrics({
    carried: {
      correctChars: 50,
      incorrectChars: 0,
      correctKeystrokes: 50,
      totalKeystrokes: 50,
      errors: 0,
      snippetsCompleted: 1,
    },
    currentTarget: 'let a = 1;',
    currentTyped: 'let ',
    elapsedSeconds: 30,
    targetDurationSeconds: null,
  });

  assert.equal(metrics.remainingSeconds, null);
  assert.equal(metrics.timeProgressPct, 0);
  assert.equal(metrics.correctChars, 54);
  assert.equal(metrics.accuracy, 100);
});
