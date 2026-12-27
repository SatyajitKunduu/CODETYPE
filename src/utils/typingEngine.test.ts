import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMetrics,
  calculateStreak,
  formatClock,
  formatDuration,
  getLocalDateKey,
  getPerformanceRating,
  isTrackedSymbol,
  normalizeCode,
  tokenizeCode,
} from './typingEngine';
import { getTargetKeyMapping } from './keyboardMap';
import type { TypingSession } from '../types';

test('normalizeCode converts CRLF and tabs to spaces', () => {
  assert.equal(normalizeCode('if (x) {\r\n\treturn 1;\r\n}'), 'if (x) {\n  return 1;\n}');
});

test('calculateMetrics computes WPM, CPM, accuracy, and progress accurately', () => {
  const target = 'const sum = (a, b) => a + b;';
  const typed = 'const sum = (a, b) => a + b;';
  const m = calculateMetrics({
    target,
    typed,
    elapsedSeconds: 30,
    correctKeystrokes: 28,
    totalKeystrokes: 28,
    errorCount: 0,
  });
  assert.equal(m.correctChars, 28);
  assert.equal(m.incorrectChars, 0);
  assert.equal(m.accuracy, 100);
  assert.equal(m.progress, 100);
  assert.equal(m.cpm, 56);
  assert.equal(m.wpm, 11);
});

test('calculateMetrics accounts for errors in accuracy and incorrectChars', () => {
  const m = calculateMetrics({
    target: 'int x = 10;',
    typed: 'int y = 10;',
    elapsedSeconds: 60,
    correctKeystrokes: 10,
    totalKeystrokes: 12,
    errorCount: 2,
  });
  assert.equal(m.correctChars, 10);
  assert.equal(m.incorrectChars, 1);
  assert.equal(m.accuracy, 83.3);
  assert.equal(m.errors, 2);
});

test('getPerformanceRating assigns appropriate academic honors', () => {
  assert.equal(getPerformanceRating(72, 98).title, 'Summa Cum Laude');
  assert.equal(getPerformanceRating(50, 95).title, 'Magna Cum Laude');
  assert.equal(getPerformanceRating(36, 90).title, 'Cum Laude');
  assert.equal(getPerformanceRating(22, 90).title, 'Careful Scholar');
  assert.equal(getPerformanceRating(18, 70).title, 'Apprentice Copyist');
});

test('calculateStreak counts consecutive days including yesterday grace', () => {
  const baseSession = (dateKey: string): TypingSession => ({
    id: dateKey,
    timestamp: `${dateKey}T10:00:00.000Z`,
    dateKey,
    exerciseId: 'py-1',
    exerciseTitle: 'Hello',
    language: 'python',
    mode: 'beginner',
    difficulty: 'Beginner',
    wpm: 40,
    cpm: 200,
    accuracy: 95,
    errors: 1,
    correctChars: 50,
    incorrectChars: 0,
    totalKeystrokes: 51,
    durationSeconds: 15,
    wordsTyped: 10,
    symbolBreakdown: {},
    timeline: [],
  });

  const today = new Date(2026, 11, 27);
  const sessions = [
    baseSession(getLocalDateKey(new Date(2026, 11, 26))),
    baseSession(getLocalDateKey(new Date(2026, 11, 25))),
    baseSession(getLocalDateKey(new Date(2026, 11, 24))),
  ];
  assert.equal(calculateStreak(sessions, today), 3);

  const gapped = [
    baseSession(getLocalDateKey(new Date(2026, 11, 27))),
    baseSession(getLocalDateKey(new Date(2026, 11, 25))),
  ];
  assert.equal(calculateStreak(gapped, today), 1);
});

test('tokenizeCode highlights keywords, strings, comments, and operators', () => {
  const sample = 'const x = "hi"; // note';
  const tokens = tokenizeCode(sample, 'javascript');
  assert.equal(tokens[0], 'keyword'); // c of const
  assert.equal(tokens[10], 'string'); // "
  assert.equal(tokens[14], 'operator'); // ;
  assert.equal(tokens[16], 'comment'); // /
});

test('formatDuration and formatClock format timestamps cleanly', () => {
  assert.equal(formatDuration(45), '45s');
  assert.equal(formatDuration(125), '2:05');
  assert.equal(formatDuration(3720), '1h 2m');
  assert.equal(formatClock(9), '00:09');
  assert.equal(formatClock(125), '02:05');
});

test('keyboard mapping detects Shift requirements for programming symbols', () => {
  const brace = getTargetKeyMapping('{');
  assert.ok(brace);
  assert.equal(brace.code, 'BracketLeft');
  assert.equal(brace.needsShift, true);
  assert.equal(brace.shiftCode, 'ShiftLeft');

  const arrow = getTargetKeyMapping('>');
  assert.ok(arrow);
  assert.equal(arrow.code, 'Period');
  assert.equal(arrow.needsShift, true);
  assert.equal(arrow.shiftCode, 'ShiftLeft');

  const semi = getTargetKeyMapping(';');
  assert.ok(semi);
  assert.equal(semi.code, 'Semicolon');
  assert.equal(semi.needsShift, false);

  assert.equal(isTrackedSymbol('{'), true);
  assert.equal(isTrackedSymbol('$'), true);
  assert.equal(isTrackedSymbol('a'), false);
});
