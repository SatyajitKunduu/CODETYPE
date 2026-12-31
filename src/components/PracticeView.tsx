import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  Keyboard,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  Difficulty,
  Exercise,
  LanguageId,
  PracticeMode,
  TypingSession,
  UserSettings,
} from '../types';
import { LANGUAGES, LANGUAGE_MAP } from '../data/languages';
import { getExercisesForLanguage } from '../data/exercises';
import { SYMBOL_EXERCISES } from '../data/symbolExercises';
import {
  calculateMetrics,
  formatClock,
  formatDuration,
  getLocalDateKey,
  isTrackedSymbol,
  normalizeCode,
  tokenizeCode,
} from '../utils/typingEngine';
import { playSound, unlockAudio } from '../utils/sound';
import { isSoundAudible } from '../utils/soundConfig';
import { getKeyCodeFromChar } from '../utils/keyboardMap';
import { VirtualKeyboard } from './VirtualKeyboard';

interface PracticeViewProps {
  exercise: Exercise;
  mode: PracticeMode;
  settings: UserSettings;
  customDraft: string;
  onUpdateCustomDraft: (code: string) => void;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onSelectExercise: (exercise: Exercise, mode?: PracticeMode) => void;
  onSelectLanguage: (language: LanguageId) => void;
  onCompleteSession: (session: TypingSession) => void;
  onBack: () => void;
}

const MODE_OPTIONS: Array<{ id: PracticeMode; label: string }> = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
  { id: 'symbol', label: 'Symbol' },
  { id: 'blind', label: 'Blind Typing' },
  { id: 'timed', label: 'Time Challenge' },
  { id: 'custom', label: 'Custom' },
];

const SYNTAX_CLASS: Record<string, string> = {
  plain: 'text-ink',
  keyword: 'syn-keyword',
  string: 'syn-string',
  comment: 'syn-comment',
  number: 'syn-number',
  type: 'syn-type',
  operator: 'syn-operator',
  function: 'syn-function',
  tag: 'syn-tag',
};

export const PracticeView: React.FC<PracticeViewProps> = ({
  exercise,
  mode,
  settings,
  customDraft,
  onUpdateCustomDraft,
  onUpdateSettings,
  onSelectExercise,
  onSelectLanguage,
  onCompleteSession,
  onBack,
}) => {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const codeContainerRef = useRef<HTMLDivElement>(null);

  const [typed, setTyped] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [correctKeystrokes, setCorrectKeystrokes] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [isFocused, setIsFocused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [strictBlocked, setStrictBlocked] = useState(false);
  const [lastKeyFeedback, setLastKeyFeedback] = useState<{
    code: string | null;
    status: 'correct' | 'error' | null;
  }>({ code: null, status: null });
  const [customEditorOpen, setCustomEditorOpen] = useState(mode === 'custom' && exercise.language !== 'custom');
  const [customDraftLocal, setCustomDraftLocal] = useState(customDraft);
  const [timeline, setTimeline] = useState<Array<{ sec: number; wpm: number; accuracy: number }>>([]);
  const [symbolBreakdown, setSymbolBreakdown] = useState<Record<string, { attempts: number; correct: number }>>({});

  const targetCode = useMemo(() => normalizeCode(exercise.code), [exercise.code]);
  const syntaxMap = useMemo(
    () => tokenizeCode(targetCode, exercise.language),
    [targetCode, exercise.language]
  );

  const lines = useMemo(() => {
    const out: Array<{ start: number; text: string }> = [];
    let start = 0;
    const parts = targetCode.split('\n');
    for (let i = 0; i < parts.length; i++) {
      out.push({ start, text: parts[i] });
      start += parts[i].length + 1; // include \n
    }
    return out;
  }, [targetCode]);

  const activeLineIndex = useMemo(() => {
    const pos = typed.length;
    for (let i = lines.length - 1; i >= 0; i--) {
      if (pos >= lines[i].start) return i;
    }
    return 0;
  }, [lines, typed.length]);

  const resetSession = useCallback(() => {
    setTyped('');
    setStartTime(null);
    setElapsedSeconds(0);
    setCorrectKeystrokes(0);
    setTotalKeystrokes(0);
    setErrorCount(0);
    setFinished(false);
    setStrictBlocked(false);
    setTimeline([]);
    setSymbolBreakdown({});
    setLastKeyFeedback({ code: null, status: null });
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  // Reset typing state whenever exercise or mode changes
  useEffect(() => {
    resetSession();
    setCustomEditorOpen(mode === 'custom' && exercise.language !== 'custom');
  }, [exercise.id, mode, resetSession]);

  // Keep custom draft synced
  useEffect(() => {
    setCustomDraftLocal(customDraft);
  }, [customDraft]);

  const metrics = useMemo(
    () =>
      calculateMetrics({
        target: targetCode,
        typed,
        elapsedSeconds,
        correctKeystrokes,
        totalKeystrokes,
        errorCount,
      }),
    [targetCode, typed, elapsedSeconds, correctKeystrokes, totalKeystrokes, errorCount]
  );

  const finishSession = useCallback(
    (
      finalTyped: string,
      finalElapsed: number,
      finalCorrectKeys: number,
      finalTotalKeys: number,
      finalErrors: number,
      finalSymbols: Record<string, { attempts: number; correct: number }>,
      finalTimeline: Array<{ sec: number; wpm: number; accuracy: number }>
    ) => {
      if (finished) return;
      setFinished(true);
      playSound('complete', settings);
      const safeElapsed = Math.max(1, Math.round(finalElapsed * 10) / 10);
      const finalMetrics = calculateMetrics({
        target: targetCode,
        typed: finalTyped,
        elapsedSeconds: safeElapsed,
        correctKeystrokes: finalCorrectKeys,
        totalKeystrokes: finalTotalKeys,
        errorCount: finalErrors,
      });

      const snapshotTimeline = [
        ...finalTimeline,
        {
          sec: Math.max(1, Math.round(safeElapsed)),
          wpm: finalMetrics.wpm,
          accuracy: finalMetrics.accuracy,
        },
      ];

      const session: TypingSession = {
        id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        dateKey: getLocalDateKey(),
        exerciseId: exercise.id,
        exerciseTitle: exercise.title,
        language: exercise.language,
        mode,
        difficulty: exercise.difficulty,
        wpm: finalMetrics.wpm,
        cpm: finalMetrics.cpm,
        accuracy: finalMetrics.accuracy,
        errors: finalMetrics.errors,
        correctChars: finalMetrics.correctChars,
        incorrectChars: finalMetrics.incorrectChars,
        totalKeystrokes: finalMetrics.totalKeystrokes,
        durationSeconds: Math.max(1, Math.round(safeElapsed)),
        wordsTyped: finalMetrics.wordsTyped,
        totalCharsTyped: finalMetrics.totalKeystrokes,
        codeLength: targetCode.length,
        lineCount: lines.length,
        difficultyLabel: exercise.difficultyLabel,
        symbolBreakdown: finalSymbols,
        timeline: snapshotTimeline,
      };
      onCompleteSession(session);
    },
    [exercise, finished, lines.length, mode, onCompleteSession, settings, targetCode]
  );

  // Live timer & timeline sampling
  useEffect(() => {
    if (startTime === null || finished) return;
    const interval = window.setInterval(() => {
      const nowSec = (Date.now() - startTime) / 1000;
      setElapsedSeconds(nowSec);

      const wholeSec = Math.floor(nowSec);
      if (wholeSec > 0 && wholeSec % 3 === 0) {
        setTimeline((prev) => {
          if (prev.some((p) => p.sec === wholeSec)) return prev;
          const m = calculateMetrics({
            target: targetCode,
            typed,
            elapsedSeconds: nowSec,
            correctKeystrokes,
            totalKeystrokes,
            errorCount,
          });
          return [...prev, { sec: wholeSec, wpm: m.wpm, accuracy: m.accuracy }];
        });
      }

      if (mode === 'timed' && nowSec >= settings.testDuration) {
        window.clearInterval(interval);
        finishSession(
          typed,
          settings.testDuration,
          correctKeystrokes,
          totalKeystrokes,
          errorCount,
          symbolBreakdown,
          timeline
        );
      }
    }, 200);
    return () => window.clearInterval(interval);
  }, [
    startTime,
    finished,
    mode,
    settings.testDuration,
    targetCode,
    typed,
    correctKeystrokes,
    totalKeystrokes,
    errorCount,
    symbolBreakdown,
    timeline,
    finishSession,
  ]);

  // Auto-scroll active caret line into view smoothly
  useEffect(() => {
    if (!settings.autoScroll || !caretRef.current || !codeContainerRef.current) return;
    caretRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeLineIndex, settings.autoScroll]);

  // Clear key press visual highlight softly
  useEffect(() => {
    if (!lastKeyFeedback.code) return;
    const t = window.setTimeout(() => {
      setLastKeyFeedback({ code: null, status: null });
    }, 210);
    return () => window.clearTimeout(t);
  }, [lastKeyFeedback]);

  const processCharInput = useCallback(
    (incoming: string, isTabInput = false, isShiftCombo = false) => {
      if (finished || customEditorOpen) return;
      if (typed.length >= targetCode.length) return;

      const now = Date.now();
      const effectiveStart = startTime ?? now;
      if (startTime === null) {
        setStartTime(now);
      }

      let curTyped = typed;
      let curCorrectKeys = correctKeystrokes;
      let curTotalKeys = totalKeystrokes;
      let curErrors = errorCount;
      const curSymbols = { ...symbolBreakdown };
      let blocked = false;
      let lastCode: string | null = null;
      let lastStatus: 'correct' | 'error' = 'correct';
      let playedTabSuccess = false;

      for (const ch of incoming) {
        if (curTyped.length >= targetCode.length) break;
        const expected = targetCode[curTyped.length];
        curTotalKeys++;
        lastCode = isTabInput ? 'Tab' : getKeyCodeFromChar(ch);

        if (isTrackedSymbol(expected)) {
          const prev = curSymbols[expected] || { attempts: 0, correct: 0 };
          curSymbols[expected] = {
            attempts: prev.attempts + 1,
            correct: prev.correct + (ch === expected ? 1 : 0),
          };
        }

        if (ch === expected) {
          curCorrectKeys++;
          curTyped += ch;
          lastStatus = 'correct';
          blocked = false;
          if (isTabInput) {
            if (!playedTabSuccess) {
              playSound('tab', settings);
              playedTabSuccess = true;
            }
          } else if (ch === '\n') {
            playSound('enter', settings);
          } else if (ch === ' ') {
            playSound('space', settings);
          } else if (isShiftCombo) {
            playSound('shift', settings);
          } else {
            playSound('key', settings);
          }
        } else {
          curErrors++;
          lastStatus = 'error';
          playSound('error', settings);
          if (settings.strictMode) {
            blocked = true;
            break;
          } else {
            curTyped += ch;
          }
        }
      }

      setStrictBlocked(blocked);
      setLastKeyFeedback({ code: lastCode, status: lastStatus });
      setTyped(curTyped);
      setCorrectKeystrokes(curCorrectKeys);
      setTotalKeystrokes(curTotalKeys);
      setErrorCount(curErrors);
      setSymbolBreakdown(curSymbols);

      if (curTyped.length >= targetCode.length && !blocked) {
        const finalElapsed = Math.max(0.2, (Date.now() - effectiveStart) / 1000);
        setElapsedSeconds(finalElapsed);
        finishSession(
          curTyped,
          finalElapsed,
          curCorrectKeys,
          curTotalKeys,
          curErrors,
          curSymbols,
          timeline
        );
      }
    },
    [
      finished,
      customEditorOpen,
      typed,
      targetCode,
      startTime,
      correctKeystrokes,
      totalKeystrokes,
      errorCount,
      symbolBreakdown,
      settings,
      finishSession,
      timeline,
    ]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (finished || customEditorOpen) return;
    unlockAudio();

    if (e.key === 'Tab') {
      e.preventDefault();
      // Preserve indentation cleanly: insert 2 spaces (or 1 space if target has 1 space left)
      const remaining = targetCode.slice(typed.length);
      if (remaining.startsWith('  ')) {
        processCharInput('  ', true);
      } else {
        processCharInput(' ', true);
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      processCharInput('\n');
      return;
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      if (typed.length > 0) {
        playSound('backspace', settings);
        setTyped((prev) => prev.slice(0, -1));
        setStrictBlocked(false);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      resetSession();
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      processCharInput(e.key, false, e.shiftKey);
    }
  };

  const handleModeSwitch = (nextMode: PracticeMode) => {
    if (nextMode === 'symbol') {
      onSelectExercise(SYMBOL_EXERCISES[0], 'symbol');
      return;
    }
    if (nextMode === 'custom') {
      setCustomEditorOpen(true);
      onSelectExercise(
        {
          id: 'custom-active',
          number: 'C-01',
          language: 'custom',
          title: 'Custom Code Passage',
          category: 'Custom Practice',
          difficulty: 'Intermediate',
          estimatedSeconds: 45,
          description: 'User-supplied snippet for focused syntax practice.',
          code: customDraftLocal,
        },
        'custom'
      );
      return;
    }
    if (nextMode === 'blind' || nextMode === 'timed') {
      onSelectExercise(exercise, nextMode);
      return;
    }

    // Difficulty modes: beginner, intermediate, advanced
    const targetDiff: Difficulty =
      nextMode === 'beginner'
        ? 'Beginner'
        : nextMode === 'intermediate'
        ? 'Intermediate'
        : 'Advanced';
    const langPool =
      exercise.language !== 'symbols' && exercise.language !== 'custom'
        ? getExercisesForLanguage(exercise.language)
        : getExercisesForLanguage('python');
    const matched = langPool.find((e) => e.difficulty === targetDiff) ?? langPool[0];
    if (matched) onSelectExercise(matched, nextMode);
  };

  const handleApplyCustomCode = () => {
    const cleaned = customDraftLocal.trim();
    if (!cleaned) return;
    onUpdateCustomDraft(cleaned);
    setCustomEditorOpen(false);
    onSelectExercise(
      {
        id: 'custom-active',
        number: 'C-01',
        language: 'custom',
        title: 'Custom Code Passage',
        category: 'Custom Practice',
        difficulty: 'Intermediate',
        estimatedSeconds: Math.max(25, Math.round(cleaned.length / 4)),
        description: 'Your custom code manuscript for deliberate practice.',
        code: cleaned,
      },
      'custom'
    );
    resetSession();
  };

  const languageExercises =
    exercise.language === 'symbols'
      ? SYMBOL_EXERCISES
      : exercise.language === 'custom'
      ? []
      : getExercisesForLanguage(exercise.language);

  const languageDisplayName =
    exercise.language === 'symbols'
      ? 'Symbols'
      : exercise.language === 'custom'
      ? 'Custom'
      : LANGUAGE_MAP[exercise.language]?.name ?? exercise.language;

  const targetChar = targetCode[typed.length] ?? '';
  const remainingTimed = Math.max(0, settings.testDuration - elapsedSeconds);

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
      {/* Top Toolbar: Back + Language switcher + quick toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {exercise.isLesson ? `${languageDisplayName} Lessons` : 'Languages'}
          </button>
          <span className="text-rule" aria-hidden="true">|</span>
          <label className="sr-only" htmlFor="practice-lang-select">
            Programming Language
          </label>
          <select
            id="practice-lang-select"
            value={exercise.language === 'symbols' || exercise.language === 'custom' ? '' : exercise.language}
            onChange={(e) => {
              if (e.target.value) onSelectLanguage(e.target.value as LanguageId);
            }}
            className="rounded-sm border border-rule bg-paper px-3 py-1.5 text-sm font-medium text-ink focus:border-gold-deep focus:outline-none cursor-pointer"
          >
            {(exercise.language === 'symbols' || exercise.language === 'custom') && (
              <option value="">{languageDisplayName} Mode</option>
            )}
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.fileExt})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const nextEnabled = !isSoundAudible(settings);
              if (nextEnabled) {
                unlockAudio();
                onUpdateSettings({
                  soundEnabled: true,
                  soundStyle: settings.soundStyle === 'silent' ? 'mechanical' : settings.soundStyle,
                  soundVolume: settings.soundVolume === 0 ? 70 : settings.soundVolume,
                });
              } else {
                onUpdateSettings({ soundEnabled: false });
              }
            }}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-rule bg-paper px-3 text-xs font-medium text-ink hover:border-gold-deep cursor-pointer whitespace-nowrap shrink-0"
            aria-label={isSoundAudible(settings) ? 'Mute typing sounds' : 'Enable typing sounds'}
          >
            {isSoundAudible(settings) ? (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
            )}
            {isSoundAudible(settings) ? 'Sound' : 'Muted'}
          </button>
          <button
            type="button"
            onClick={() => onUpdateSettings({ showKeyboard: !settings.showKeyboard })}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-rule bg-paper px-3 text-xs font-medium text-ink hover:border-gold-deep cursor-pointer whitespace-nowrap shrink-0"
            aria-label={settings.showKeyboard ? 'Hide virtual keyboard' : 'Show virtual keyboard'}
          >
            <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            {settings.showKeyboard ? 'Hide Keys' : 'Show Keys'}
          </button>
          <button
            type="button"
            onClick={resetSession}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-rule bg-paper px-3 text-xs font-medium text-ink hover:border-gold-deep cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Restart exercise"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Restart
          </button>
        </div>
      </div>

      {/* Practice Mode Selector */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1 rounded-sm border border-rule bg-paper-alt/60 p-1"
          role="tablist"
          aria-label="Practice modes"
        >
          {MODE_OPTIONS.map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleModeSwitch(opt.id)}
                className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border border-rule bg-paper text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {languageExercises.length > 0 && !exercise.isLesson && (
          <div className="flex items-center gap-2">
            <label className="text-xs text-ink-muted" htmlFor="exercise-select">
              Chapter:
            </label>
            <select
              id="exercise-select"
              value={exercise.id}
              onChange={(e) => {
                const found = languageExercises.find((ex) => ex.id === e.target.value);
                if (found) onSelectExercise(found, mode);
              }}
              className="max-w-[340px] rounded-sm border border-rule bg-paper px-3 py-1.5 text-xs text-ink focus:border-gold-deep focus:outline-none cursor-pointer"
            >
              {languageExercises.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.number} · {ex.title} ({ex.difficulty})
                </option>
              ))}
            </select>
          </div>
        )}
        {exercise.isLesson && (
          <span className="text-xs text-ink-muted tabular-nums">
            Lesson #{exercise.number}
            {` · ${lines.length} ${lines.length === 1 ? 'line' : 'lines'} · ${targetCode.length} chars`}
            {exercise.recommendedWpm ? ` · Target ${exercise.recommendedWpm} WPM` : ''}
            {exercise.recommendedAccuracy ? ` · ${exercise.recommendedAccuracy}% acc` : ''}
          </span>
        )}
      </div>

      {/* Custom Code Drawer */}
      {customEditorOpen && (
        <div className="paper-sheet mt-5 rounded-sm p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-ink">
                Paste Custom Code Passage
              </h2>
              <p className="mt-1 text-sm text-ink-muted">
                Enter any snippet to practice typing it directly inside the manuscript engine.
              </p>
            </div>
            {exercise.language === 'custom' && (
              <button
                type="button"
                onClick={() => setCustomEditorOpen(false)}
                className="text-xs text-ink-muted hover:text-ink underline cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
          <textarea
            value={customDraftLocal}
            onChange={(e) => setCustomDraftLocal(e.target.value)}
            rows={7}
            spellCheck={false}
            placeholder="Paste your code snippet here..."
            aria-label="Custom code snippet"
            className="mt-4 w-full rounded-sm border border-rule bg-parchment p-3 font-code text-sm text-ink focus:border-gold-deep focus:outline-none"
          />
          <div className="mt-4 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleApplyCustomCode}
              disabled={!customDraftLocal.trim()}
              className="inline-flex items-center gap-2 rounded-sm bg-ink px-5 py-2 text-sm font-semibold text-paper hover:bg-gold-deep disabled:opacity-40 cursor-pointer"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Load Into Editor
            </button>
          </div>
        </div>
      )}

      {/* Live Typing Statistics Strip */}
      <div
        className="paper-sheet mt-3.5 grid grid-cols-2 divide-y divide-rule rounded-sm sm:grid-cols-4 lg:grid-cols-8 sm:divide-y-0 sm:divide-x"
        aria-label="Live typing statistics"
      >
        <div className="px-3.5 py-2">
          <p className="text-[11px] text-ink-muted">WPM</p>
          <p className="font-code text-lg font-semibold text-ink tabular-nums" data-testid="live-wpm">
            {metrics.wpm}
          </p>
        </div>
        <div className="px-3.5 py-3">
          <p className="text-[11px] text-ink-muted">CPM</p>
          <p className="font-code text-lg font-semibold text-ink tabular-nums">
            {metrics.cpm}
          </p>
        </div>
        <div className="px-3.5 py-3">
          <p className="text-[11px] text-ink-muted">Accuracy</p>
          <p className="font-code text-lg font-semibold text-ink tabular-nums" data-testid="live-accuracy">
            {metrics.accuracy}%
          </p>
        </div>
        <div className="px-3.5 py-3">
          <p className="text-[11px] text-ink-muted">Errors</p>
          <p className={`font-code text-lg font-semibold tabular-nums ${metrics.errors > 0 ? 'text-error-ink' : 'text-ink'}`} data-testid="live-errors">
            {metrics.errors}
          </p>
        </div>
        <div className="px-3.5 py-3">
          <p className="text-[11px] text-ink-muted">Correct</p>
          <p className="font-code text-lg font-semibold text-success-ink tabular-nums">
            {metrics.correctChars}
          </p>
        </div>
        <div className="px-3.5 py-3">
          <p className="text-[11px] text-ink-muted">Incorrect</p>
          <p className={`font-code text-lg font-semibold tabular-nums ${metrics.incorrectChars > 0 ? 'text-error-ink' : 'text-ink-muted'}`}>
            {metrics.incorrectChars}
          </p>
        </div>
        <div className="px-3.5 py-3">
          <p className="text-[11px] text-ink-muted">
            {mode === 'timed' ? 'Remaining' : 'Elapsed'}
          </p>
          <p className="font-code text-lg font-semibold text-ink tabular-nums">
            {mode === 'timed' ? formatClock(remainingTimed) : formatClock(elapsedSeconds)}
          </p>
        </div>
        <div className="px-3.5 py-3">
          <p className="text-[11px] text-ink-muted">Progress</p>
          <p className="font-code text-lg font-semibold text-ink tabular-nums" data-testid="live-progress">
            {metrics.progress}%
          </p>
        </div>
      </div>

      {/* Historical Paper Exercise Manuscript Sheet */}
      <section className="paper-sheet mt-3.5 rounded-sm overflow-hidden">
        {/* Manuscript header */}
        <div className="border-b border-rule bg-paper-alt/40 px-5 py-3 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <p className="text-[11px] tracking-[0.14em] text-ink-muted">
                {exercise.isLesson ? `Lesson ${exercise.number}` : `Exercise ${exercise.number}`} · {languageDisplayName} · {exercise.difficultyLabel ?? exercise.difficulty} · Est. {formatDuration(exercise.estimatedSeconds)}
              </p>
              <h1 className="mt-0.5 font-display text-xl font-semibold text-ink sm:text-2xl">
                {exercise.title}
              </h1>
            </div>
            <div className="flex items-center gap-3 text-xs text-ink-muted">
              <span>{exercise.category}</span>
              {mode === 'custom' && !customEditorOpen && (
                <button
                  type="button"
                  onClick={() => setCustomEditorOpen(true)}
                  className="text-gold-deep hover:text-ink underline cursor-pointer"
                >
                  Edit Snippet
                </button>
              )}
              {mode === 'blind' && (
                <span className="inline-flex items-center gap-1 font-medium text-gold-deep">
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  Blind Mode
                </span>
              )}
            </div>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted sm:text-sm">{exercise.description}</p>
        </div>

        {/* Thin progress rule */}
        <div className="h-1 w-full bg-paper-alt">
          <div
            className="h-full bg-gold-deep transition-all duration-150"
            style={{ width: `${metrics.progress}%` }}
          />
        </div>

        {/* Live Typing Code Area */}
        <div
          ref={codeContainerRef}
          onClick={() => inputRef.current?.focus()}
          className="relative max-h-[340px] overflow-y-auto px-4 py-4 sm:px-6 cursor-text manuscript-ruled"
          style={{ fontSize: `${settings.fontSize}px`, lineHeight: '2.15rem' }}
        >
          {/* Hidden accessible typing capture input */}
          <textarea
            ref={inputRef}
            data-testid="typing-input"
            aria-label={`Type the ${languageDisplayName} code exercise here`}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value=""
            onChange={() => {}}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="sr-only pointer-events-none"
          />

          <div className="font-code">
            {lines.map((line, lineIdx) => {
              const isHiddenBlind = mode === 'blind' && lineIdx > activeLineIndex;
              const isActiveLine = lineIdx === activeLineIndex;
              const lineChars = line.text.split('');
              const newlineGlobalIndex = line.start + line.text.length;
              const hasNewline = lineIdx < lines.length - 1;

              return (
                <div
                  key={lineIdx}
                  className={`flex items-start ${
                    isActiveLine && isFocused ? 'bg-gold/10 -mx-2 px-2 rounded-xs' : ''
                  }`}
                >
                  <span
                    className="mr-5 w-7 shrink-0 select-none text-right text-xs leading-[2.15rem] text-ink-muted/70 tabular-nums"
                    aria-hidden="true"
                  >
                    {lineIdx + 1}
                  </span>
                  <div className="min-w-0 flex-1 whitespace-pre-wrap break-all">
                    {isHiddenBlind ? (
                      <span className="inline-flex items-center gap-2 text-xs italic text-ink-muted/65 select-none">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Hidden line (complete current line to reveal)
                      </span>
                    ) : (
                      <>
                        {lineChars.map((ch, colIdx) => {
                          const globalIdx = line.start + colIdx;
                          const isTyped = globalIdx < typed.length;
                          const isCurrent = globalIdx === typed.length;
                          const typedChar = typed[globalIdx];
                          const isCorrect = isTyped && typedChar === ch;
                          const isError = isTyped && typedChar !== ch;
                          const synClass = SYNTAX_CLASS[syntaxMap[globalIdx]] ?? 'text-ink';

                          let charStyle = `${synClass}`;
                          if (isCorrect) {
                            charStyle = 'text-success-ink bg-success-ink/10';
                          } else if (isError) {
                            charStyle = settings.highlightErrors
                              ? 'text-error-ink bg-error-ink/20 underline decoration-error-ink decoration-2 underline-offset-4'
                              : 'text-error-ink';
                          } else if (isCurrent) {
                            charStyle = `${synClass} bg-gold/30 border-b-2 border-gold-deep ${
                              settings.caretBlink && isFocused ? 'ct-caret-blink' : ''
                            }`;
                          }

                          const displayChar = ch === ' ' ? '\u00A0' : ch;
                          return (
                            <span
                              key={colIdx}
                              ref={isCurrent ? caretRef : undefined}
                              className={`relative inline ${charStyle}`}
                            >
                              {displayChar}
                            </span>
                          );
                        })}

                        {hasNewline && (
                          <span
                            ref={newlineGlobalIndex === typed.length ? caretRef : undefined}
                            className={`ml-0.5 inline-block rounded-xs px-1 text-[11px] leading-tight align-middle select-none ${
                              newlineGlobalIndex < typed.length
                                ? typed[newlineGlobalIndex] === '\n'
                                  ? 'text-success-ink/70'
                                  : 'bg-error-ink/20 text-error-ink'
                                : newlineGlobalIndex === typed.length
                                ? `bg-gold/35 text-ink font-semibold ${
                                    settings.caretBlink && isFocused ? 'ct-caret-blink' : ''
                                  }`
                                : 'text-ink-muted/45'
                            }`}
                          >
                            ↵
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer guidance bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-paper-alt/30 px-5 py-2.5 text-xs text-ink-muted">
          <span>
            {strictBlocked ? (
              <span className="font-medium text-error-ink">
                Strict mode active — press the highlighted key to continue.
              </span>
            ) : isFocused ? (
              'Typing active · Press Enter at ↵ · Tab inserts 2 spaces · Esc restarts'
            ) : (
              'Click the manuscript sheet above to focus your keyboard and begin typing.'
            )}
          </span>
          {!isFocused && (
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              className="font-medium text-gold-deep hover:text-ink underline cursor-pointer"
            >
              Focus Editor
            </button>
          )}
        </div>
      </section>

      {/* Interactive Virtual Keyboard */}
      {settings.showKeyboard && (
        <div className="mt-3.5">
          <VirtualKeyboard
            targetChar={targetChar}
            lastPressedCode={lastKeyFeedback.code}
            lastPressedStatus={lastKeyFeedback.status}
          />
        </div>
      )}
    </div>
  );
};
