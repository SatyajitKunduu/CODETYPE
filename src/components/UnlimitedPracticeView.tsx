import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Infinity as InfinityIcon,
  Keyboard,
  Play,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  Exercise,
  LanguageId,
  TypingSession,
  UserSettings,
} from '../types';
import { LANGUAGES, LANGUAGE_MAP } from '../data/languages';
import { getUnlimitedPoolCount, getUnlimitedPoolForLanguage } from '../data/unlimitedSnippets';
import {
  formatClock,
  getLocalDateKey,
  isTrackedSymbol,
  normalizeCode,
  tokenizeCode,
} from '../utils/typingEngine';
import {
  aggregateUnlimitedMetrics,
  pickNextSnippet,
  UNLIMITED_DURATION_PRESETS,
  validateCustomMinutes,
  type CumulativeTotals,
} from '../utils/unlimitedEngine';
import { playSound, unlockAudio } from '../utils/sound';
import { isSoundAudible } from '../utils/soundConfig';
import { getKeyCodeFromChar } from '../utils/keyboardMap';
import { VirtualKeyboard } from './VirtualKeyboard';
import { UnlimitedResults } from './UnlimitedResults';

interface UnlimitedPracticeViewProps {
  settings: UserSettings;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onSaveSession: (session: TypingSession) => void;
  onBackToDashboard: () => void;
  initialLanguage?: LanguageId;
}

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

const EMPTY_TOTALS: CumulativeTotals = {
  correctChars: 0,
  incorrectChars: 0,
  correctKeystrokes: 0,
  totalKeystrokes: 0,
  errors: 0,
  snippetsCompleted: 0,
};

type Phase = 'setup' | 'active' | 'results';

export const UnlimitedPracticeView: React.FC<UnlimitedPracticeViewProps> = ({
  settings,
  onUpdateSettings,
  onSaveSession,
  onBackToDashboard,
  initialLanguage = 'python',
}) => {
  const [phase, setPhase] = useState<Phase>('setup');
  const [selectedLang, setSelectedLang] = useState<LanguageId>(initialLanguage);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('5m');
  const [customMinutes, setCustomMinutes] = useState<string>('3');
  const [customError, setCustomError] = useState<string | null>(null);
  const [targetDurationSeconds, setTargetDurationSeconds] = useState<number | null>(300);

  // Active session state
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const caretRef = useRef<HTMLSpanElement>(null);
  const codeContainerRef = useRef<HTMLDivElement>(null);
  const finishedRef = useRef(false);
  const swapLockUntilRef = useRef(0);
  const langSectionRef = useRef<HTMLDivElement>(null);
  const durationSectionRef = useRef<HTMLDivElement>(null);

  const [currentSnippet, setCurrentSnippet] = useState<Exercise>(() => {
    const pool = getUnlimitedPoolForLanguage(initialLanguage);
    return pool[0];
  });
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [typed, setTyped] = useState('');
  const [carried, setCarried] = useState<CumulativeTotals>(EMPTY_TOTALS);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [peakWpm, setPeakWpm] = useState(0);
  const [symbolBreakdown, setSymbolBreakdown] = useState<Record<string, { attempts: number; correct: number }>>({});
  const [timeline, setTimeline] = useState<Array<{ sec: number; wpm: number; accuracy: number }>>([]);
  const [isFocused, setIsFocused] = useState(false);
  const [lastKeyFeedback, setLastKeyFeedback] = useState<{
    code: string | null;
    status: 'correct' | 'error' | null;
  }>({ code: null, status: null });
  const [snippetFlash, setSnippetFlash] = useState(false);
  const [completedSession, setCompletedSession] = useState<TypingSession | null>(null);

  const pool = useMemo(() => getUnlimitedPoolForLanguage(selectedLang), [selectedLang]);
  const targetCode = useMemo(() => normalizeCode(currentSnippet.code), [currentSnippet.code]);
  const syntaxMap = useMemo(
    () => tokenizeCode(targetCode, selectedLang),
    [targetCode, selectedLang]
  );

  const lines = useMemo(() => {
    const out: Array<{ start: number; text: string }> = [];
    let start = 0;
    const parts = targetCode.split('\n');
    for (let i = 0; i < parts.length; i++) {
      out.push({ start, text: parts[i] });
      start += parts[i].length + 1;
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

  const metrics = useMemo(
    () =>
      aggregateUnlimitedMetrics({
        carried,
        currentTarget: targetCode,
        currentTyped: typed,
        elapsedSeconds,
        targetDurationSeconds,
      }),
    [carried, targetCode, typed, elapsedSeconds, targetDurationSeconds]
  );

  // Refs for accurate timer-expiry completion
  const stateRef = useRef({
    carried,
    targetCode,
    typed,
    peakWpm,
    symbolBreakdown,
    timeline,
    selectedLang,
    targetDurationSeconds,
  });
  stateRef.current = {
    carried,
    targetCode,
    typed,
    peakWpm,
    symbolBreakdown,
    timeline,
    selectedLang,
    targetDurationSeconds,
  };

  const finalizeSession = useCallback(
    (finalElapsedSec: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      playSound('complete', settings);

      const snap = stateRef.current;
      const safeElapsed = Math.max(1, Math.round(finalElapsedSec));
      const finalMetrics = aggregateUnlimitedMetrics({
        carried: snap.carried,
        currentTarget: snap.targetCode,
        currentTyped: snap.typed,
        elapsedSeconds: safeElapsed,
        targetDurationSeconds: snap.targetDurationSeconds,
      });

      const highestWpm = Math.max(snap.peakWpm, finalMetrics.wpm);
      const durationLabel =
        snap.targetDurationSeconds === null
          ? 'No Timer'
          : formatClock(snap.targetDurationSeconds);
      const langMeta = LANGUAGE_MAP[snap.selectedLang];

      const fullTimeline = [
        ...snap.timeline,
        {
          sec: safeElapsed,
          wpm: finalMetrics.wpm,
          accuracy: finalMetrics.accuracy,
        },
      ];

      const session: TypingSession = {
        id: `unlim-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        dateKey: getLocalDateKey(),
        exerciseId: `unlimited-${snap.selectedLang}`,
        exerciseTitle: `Unlimited ${langMeta.name} (${durationLabel})`,
        language: snap.selectedLang,
        mode: 'unlimited',
        difficulty: langMeta.difficulty,
        wpm: finalMetrics.wpm,
        cpm: finalMetrics.cpm,
        accuracy: finalMetrics.accuracy,
        errors: finalMetrics.errors,
        correctChars: finalMetrics.correctChars,
        incorrectChars: finalMetrics.incorrectChars,
        totalKeystrokes: snap.carried.totalKeystrokes,
        durationSeconds: safeElapsed,
        wordsTyped: finalMetrics.wordsTyped,
        snippetsCompleted: snap.carried.snippetsCompleted,
        highestWpm,
        totalCharsTyped: finalMetrics.totalCharsTyped,
        symbolBreakdown: snap.symbolBreakdown,
        timeline: fullTimeline,
      };

      onSaveSession(session);
      setCompletedSession(session);
      setPhase('results');
    },
    [onSaveSession, settings]
  );

  const beginSessionWith = useCallback(
    (lang: LanguageId, durationSec: number | null) => {
      unlockAudio();
      const langPool = getUnlimitedPoolForLanguage(lang);
      const { snippet, nextRecentIds } = pickNextSnippet(langPool, []);
      finishedRef.current = false;
      swapLockUntilRef.current = 0;
      setSelectedLang(lang);
      setTargetDurationSeconds(durationSec);
      setCurrentSnippet(snippet);
      setRecentIds(nextRecentIds);
      setTyped('');
      setCarried(EMPTY_TOTALS);
      setStartTime(null);
      setElapsedSeconds(0);
      setPeakWpm(0);
      setSymbolBreakdown({});
      setTimeline([]);
      setCompletedSession(null);
      setLastKeyFeedback({ code: null, status: null });
      setPhase('active');
      requestAnimationFrame(() => inputRef.current?.focus());
    },
    []
  );

  const handleStartFromSetup = () => {
    if (selectedPresetId === 'custom') {
      const check = validateCustomMinutes(customMinutes);
      if (!check.valid || check.seconds === null) {
        setCustomError(check.error);
        return;
      }
      setCustomError(null);
      beginSessionWith(selectedLang, check.seconds);
      return;
    }
    const preset =
      UNLIMITED_DURATION_PRESETS.find((p) => p.id === selectedPresetId) ??
      UNLIMITED_DURATION_PRESETS[2];
    setCustomError(null);
    beginSessionWith(selectedLang, preset.seconds);
  };

  // Continuous timer loop (never resets when advancing snippets)
  useEffect(() => {
    if (phase !== 'active' || startTime === null) return;
    const interval = window.setInterval(() => {
      if (finishedRef.current) return;
      const nowSec = (Date.now() - startTime) / 1000;
      setElapsedSeconds(nowSec);

      const snap = stateRef.current;
      const live = aggregateUnlimitedMetrics({
        carried: snap.carried,
        currentTarget: snap.targetCode,
        currentTyped: snap.typed,
        elapsedSeconds: nowSec,
        targetDurationSeconds: snap.targetDurationSeconds,
      });

      if (nowSec >= 3 && live.wpm > snap.peakWpm) {
        setPeakWpm(live.wpm);
      }

      const wholeSec = Math.floor(nowSec);
      if (wholeSec > 0 && wholeSec % 4 === 0) {
        setTimeline((prev) => {
          if (prev.some((p) => p.sec === wholeSec)) return prev;
          return [...prev, { sec: wholeSec, wpm: live.wpm, accuracy: live.accuracy }];
        });
      }

      if (snap.targetDurationSeconds !== null && nowSec >= snap.targetDurationSeconds) {
        window.clearInterval(interval);
        setElapsedSeconds(snap.targetDurationSeconds);
        finalizeSession(snap.targetDurationSeconds);
      }
    }, 200);
    return () => window.clearInterval(interval);
  }, [phase, startTime, finalizeSession]);

  // Auto-scroll active line into view
  useEffect(() => {
    if (phase !== 'active' || !settings.autoScroll || !caretRef.current) return;
    caretRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeLineIndex, phase, settings.autoScroll]);

  // Clear virtual key feedback softly
  useEffect(() => {
    if (!lastKeyFeedback.code) return;
    const t = window.setTimeout(() => setLastKeyFeedback({ code: null, status: null }), 190);
    return () => window.clearTimeout(t);
  }, [lastKeyFeedback]);

  // Clear brief snippet transition highlight
  useEffect(() => {
    if (!snippetFlash) return;
    const t = window.setTimeout(() => setSnippetFlash(false), 380);
    return () => window.clearTimeout(t);
  }, [snippetFlash]);

  const advanceToNextSnippet = useCallback(
    (finalTyped: string, updatedCarried: CumulativeTotals) => {
      let curCorrect = 0;
      let curIncorrect = 0;
      const len = Math.min(finalTyped.length, targetCode.length);
      for (let i = 0; i < len; i++) {
        if (finalTyped[i] === targetCode[i]) curCorrect++;
        else curIncorrect++;
      }

      const mergedCarried: CumulativeTotals = {
        correctChars: updatedCarried.correctChars + curCorrect,
        incorrectChars: updatedCarried.incorrectChars + curIncorrect,
        correctKeystrokes: updatedCarried.correctKeystrokes,
        totalKeystrokes: updatedCarried.totalKeystrokes,
        errors: updatedCarried.errors,
        snippetsCompleted: updatedCarried.snippetsCompleted + 1,
      };

      const { snippet, nextRecentIds } = pickNextSnippet(pool, recentIds);
      // Short rollover guard prevents accidental extra keypresses from marking errors on new snippet
      swapLockUntilRef.current = Date.now() + 90;
      setCarried(mergedCarried);
      setCurrentSnippet(snippet);
      setRecentIds(nextRecentIds);
      setTyped('');
      setSnippetFlash(true);
      if (codeContainerRef.current) {
        codeContainerRef.current.scrollTop = 0;
      }
      playSound('enter', settings);
    },
    [pool, recentIds, settings, targetCode]
  );

  const processCharInput = useCallback(
    (incoming: string, isTabInput = false, isShiftCombo = false) => {
      if (phase !== 'active' || finishedRef.current) return;
      if (Date.now() < swapLockUntilRef.current) return;

      if (startTime === null) {
        setStartTime(Date.now());
      }

      let curTyped = typed;
      const nextCarried = { ...carried };
      const nextSymbols = { ...symbolBreakdown };
      let lastCode: string | null = null;
      let lastStatus: 'correct' | 'error' = 'correct';
      let playedTabSound = false;
      let hitSnippetEnd = false;

      for (const ch of incoming) {
        if (curTyped.length >= targetCode.length) {
          hitSnippetEnd = true;
          break;
        }
        const expected = targetCode[curTyped.length];
        nextCarried.totalKeystrokes++;
        lastCode = isTabInput ? 'Tab' : getKeyCodeFromChar(ch);

        if (isTrackedSymbol(expected)) {
          const prev = nextSymbols[expected] || { attempts: 0, correct: 0 };
          nextSymbols[expected] = {
            attempts: prev.attempts + 1,
            correct: prev.correct + (ch === expected ? 1 : 0),
          };
        }

        if (ch === expected) {
          nextCarried.correctKeystrokes++;
          curTyped += ch;
          lastStatus = 'correct';
          if (curTyped.length >= targetCode.length) {
            hitSnippetEnd = true;
            break;
          }
          if (isTabInput) {
            if (!playedTabSound) {
              playSound('tab', settings);
              playedTabSound = true;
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
          nextCarried.errors++;
          lastStatus = 'error';
          playSound('error', settings);
          if (settings.strictMode) {
            break;
          } else {
            curTyped += ch;
            if (curTyped.length >= targetCode.length) {
              hitSnippetEnd = true;
              break;
            }
          }
        }
      }

      setSymbolBreakdown(nextSymbols);
      setLastKeyFeedback({ code: lastCode, status: lastStatus });

      if (hitSnippetEnd) {
        advanceToNextSnippet(curTyped, nextCarried);
      } else {
        setCarried(nextCarried);
        setTyped(curTyped);
      }
    },
    [phase, startTime, typed, carried, symbolBreakdown, targetCode, settings, advanceToNextSnippet]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (phase !== 'active' || finishedRef.current) return;
    if (e.repeat) {
      // Prevent accidental held-key duplicate bursts from inflating error counts
      e.preventDefault();
      return;
    }
    unlockAudio();

    if (e.key === 'Tab') {
      e.preventDefault();
      const remaining = targetCode.slice(typed.length);
      processCharInput(remaining.startsWith('  ') ? '  ' : ' ', true);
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
      }
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      processCharInput(e.key, false, e.shiftKey);
    }
  };

  // ── RESULTS PHASE ──
  if (phase === 'results' && completedSession) {
    return (
      <UnlimitedResults
        session={completedSession}
        onRestartPractice={() => beginSessionWith(selectedLang, targetDurationSeconds)}
        onTryAnotherDuration={() => {
          setPhase('setup');
          requestAnimationFrame(() =>
            durationSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
          );
        }}
        onChangeLanguage={() => {
          setPhase('setup');
          requestAnimationFrame(() =>
            langSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
          );
        }}
        onBackToDashboard={onBackToDashboard}
      />
    );
  }

  // ── SETUP PHASE ──
  if (phase === 'setup') {
    const selectedLangMeta = LANGUAGE_MAP[selectedLang];
    const selectedDurationLabel =
      selectedPresetId === 'custom'
        ? `${customMinutes || '—'} min custom`
        : UNLIMITED_DURATION_PRESETS.find((p) => p.id === selectedPresetId)?.label ?? '5 Minutes';

    return (
      <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6 lg:px-8 lg:py-8">
        <div className="border-b border-rule pb-4">
          <p className="text-xs font-medium tracking-[0.16em] text-ink-muted">
            Endless Coding Drills · Continuous Queue
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-semibold text-ink">
            Unlimited Practice
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted sm:text-base">
            Pick any language and practice duration. When one code snippet finishes,
            another fresh snippet loads automatically without interrupting your timer.
          </p>
        </div>

        {/* Step 1: Time Selection Cards */}
        <section ref={durationSectionRef} className="mt-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-ink">
              1. Select Practice Duration
            </h2>
            <span className="text-xs text-ink-muted">
              Selected: <span className="font-semibold text-gold-deep">{selectedDurationLabel}</span>
            </span>
          </div>

          <div
            className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4"
            role="radiogroup"
            aria-label="Practice duration presets"
          >
            {UNLIMITED_DURATION_PRESETS.map((preset) => {
              const active = selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setSelectedPresetId(preset.id);
                    setCustomError(null);
                  }}
                  className={`flex flex-col items-start rounded-sm border p-3.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep ${
                    active
                      ? 'border-gold-deep bg-gold/18 ring-1 ring-gold-deep/60 shadow-sm'
                      : 'border-rule bg-paper shadow-xs hover:border-gold'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    {preset.seconds === null ? (
                      <InfinityIcon className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                    ) : (
                      <Clock className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                    )}
                    {active && (
                      <span className="text-[11px] font-semibold text-gold-deep">Selected</span>
                    )}
                  </div>
                  <p className="mt-2 font-display text-lg font-semibold text-ink">
                    {preset.label}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">{preset.sublabel}</p>
                </button>
              );
            })}

            {/* Custom Time Card */}
            <div
              onClick={() => setSelectedPresetId('custom')}
              className={`flex flex-col rounded-sm border p-3.5 transition-colors cursor-pointer ${
                selectedPresetId === 'custom'
                  ? 'border-gold-deep bg-gold/18 ring-1 ring-gold-deep/60 shadow-sm'
                  : 'border-rule bg-paper shadow-xs hover:border-gold'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="custom-minutes-input" className="text-xs font-medium text-gold-deep cursor-pointer">
                  Custom Time
                </label>
                {selectedPresetId === 'custom' && (
                  <span className="text-[11px] font-semibold text-gold-deep">Selected</span>
                )}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <input
                  id="custom-minutes-input"
                  type="number"
                  min={0.5}
                  max={180}
                  step={0.5}
                  value={customMinutes}
                  onFocus={() => setSelectedPresetId('custom')}
                  onChange={(e) => {
                    setSelectedPresetId('custom');
                    setCustomMinutes(e.target.value);
                    setCustomError(null);
                  }}
                  aria-label="Custom duration in minutes"
                  className="w-20 rounded-sm border border-rule bg-paper px-2.5 py-1 font-code text-sm text-ink focus:border-gold-deep focus:outline-none tabular-nums"
                />
                <span className="text-xs text-ink-muted">min</span>
              </div>
              {customError ? (
                <p className="mt-1.5 text-[11px] text-error-ink">{customError}</p>
              ) : (
                <p className="mt-1.5 text-xs text-ink-muted">0.5 to 180 minutes</p>
              )}
            </div>
          </div>
        </section>

        {/* Step 2: Language Selection Grid */}
        <section ref={langSectionRef} className="mt-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-xl font-semibold text-ink">
              2. Choose Programming Language
            </h2>
            <span className="text-xs text-ink-muted">
              Only {selectedLangMeta.name} snippets will appear
            </span>
          </div>

          <div
            className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
            role="radiogroup"
            aria-label="Programming language for unlimited practice"
          >
            {LANGUAGES.map((lang) => {
              const active = selectedLang === lang.id;
              const count = getUnlimitedPoolCount(lang.id);
              return (
                <button
                  key={lang.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setSelectedLang(lang.id)}
                  className={`flex flex-col items-start rounded-sm border p-3 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep ${
                    active
                      ? 'border-gold-deep bg-gold/18 ring-1 ring-gold-deep/60 shadow-sm'
                      : 'border-rule bg-paper shadow-xs hover:border-gold'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="font-code text-xs font-semibold text-gold-deep">
                      {lang.monogram}
                    </span>
                    {active && (
                      <span className="text-[10px] font-semibold text-gold-deep">
                        Selected
                      </span>
                    )}
                  </div>
                  <span className="mt-1 font-display text-base font-semibold text-ink">
                    {lang.name}
                  </span>
                  <span className="mt-0.5 text-[11px] text-ink-muted tabular-nums">
                    {count} unique snippets
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Launch Bar */}
        <div className="paper-sheet mt-6 flex flex-col items-start justify-between gap-4 rounded-sm px-6 py-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-lg font-semibold text-ink">
              {selectedLangMeta.name} · {selectedDurationLabel}
            </p>
            <p className="text-xs text-ink-muted">
              {getUnlimitedPoolCount(selectedLang)} syntax-verified snippets queued in non-repeating rotation · Timer starts on your first keystroke.
            </p>
          </div>
          <button
            type="button"
            onClick={handleStartFromSetup}
            className="inline-flex items-center gap-2 rounded-sm bg-ink px-6 py-3 text-sm font-semibold text-paper transition-colors hover:bg-gold-deep cursor-pointer whitespace-nowrap shrink-0"
          >
            Start Unlimited Practice
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  // ── ACTIVE TYPING PHASE ──
  const targetChar = targetCode[typed.length] ?? '';
  const langMeta = LANGUAGE_MAP[selectedLang];

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8 lg:py-5">
      {/* Compact Session Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3">
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-semibold text-ink">
            Unlimited {langMeta.name}
          </span>
          <span className="text-rule" aria-hidden="true">|</span>
          <span className="text-xs text-ink-muted tabular-nums">
            {targetDurationSeconds === null ? 'No Timer' : `Target ${formatClock(targetDurationSeconds)}`} · {carried.snippetsCompleted} completed
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {startTime === null && (
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                setStartTime(Date.now());
                inputRef.current?.focus();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm border border-gold-deep bg-gold/15 px-3 text-xs font-semibold text-ink hover:bg-gold/25 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Start Timer
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              const nextEnabled = !isSoundAudible(settings);
              if (nextEnabled) unlockAudio();
              onUpdateSettings({
                soundEnabled: nextEnabled,
                soundStyle: nextEnabled && settings.soundStyle === 'silent' ? 'mechanical' : settings.soundStyle,
                soundVolume: nextEnabled && settings.soundVolume === 0 ? 70 : settings.soundVolume,
              });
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
          >
            <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            {settings.showKeyboard ? 'Hide Keys' : 'Show Keys'}
          </button>
          <button
            type="button"
            onClick={() => finalizeSession(elapsedSeconds)}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm bg-ink px-3.5 text-xs font-semibold text-paper hover:bg-gold-deep cursor-pointer whitespace-nowrap shrink-0"
          >
            <Square className="h-3 w-3" aria-hidden="true" />
            Finish &amp; Results
          </button>
        </div>
      </div>

      {/* Live Cumulative Statistics Strip */}
      <div
        className="paper-sheet mt-3.5 grid grid-cols-2 divide-y divide-rule rounded-sm sm:grid-cols-4 lg:grid-cols-7 sm:divide-y-0 sm:divide-x"
        aria-label="Live unlimited practice metrics"
      >
        <div className="px-3.5 py-2">
          <p className="text-[11px] text-ink-muted">
            {targetDurationSeconds === null ? 'Elapsed' : 'Remaining'}
          </p>
          <p className="font-code text-lg font-semibold text-gold-deep tabular-nums" data-testid="unlimited-timer">
            {metrics.remainingSeconds !== null
              ? formatClock(metrics.remainingSeconds)
              : formatClock(elapsedSeconds)}
          </p>
        </div>
        <div className="px-3.5 py-2">
          <p className="text-[11px] text-ink-muted">Live WPM</p>
          <p className="font-code text-lg font-semibold text-ink tabular-nums">
            {metrics.wpm}
          </p>
        </div>
        <div className="px-3.5 py-2">
          <p className="text-[11px] text-ink-muted">CPM</p>
          <p className="font-code text-lg font-semibold text-ink tabular-nums">
            {metrics.cpm}
          </p>
        </div>
        <div className="px-3.5 py-2">
          <p className="text-[11px] text-ink-muted">Accuracy</p>
          <p className="font-code text-lg font-semibold text-ink tabular-nums">
            {metrics.accuracy}%
          </p>
        </div>
        <div className="px-3.5 py-2">
          <p className="text-[11px] text-ink-muted">Correct Chars</p>
          <p className="font-code text-lg font-semibold text-success-ink tabular-nums" data-testid="unlimited-correct">
            {metrics.correctChars}
          </p>
        </div>
        <div className="px-3.5 py-2">
          <p className="text-[11px] text-ink-muted">Mistakes</p>
          <p className={`font-code text-lg font-semibold tabular-nums ${metrics.errors > 0 ? 'text-error-ink' : 'text-ink'}`}>
            {metrics.errors}
          </p>
        </div>
        <div className="col-span-2 px-3.5 py-2 sm:col-span-1">
          <p className="text-[11px] text-ink-muted">
            {targetDurationSeconds === null ? 'Snippets' : 'Progress'}
          </p>
          <p className="font-code text-lg font-semibold text-ink tabular-nums" data-testid="unlimited-snippets">
            {targetDurationSeconds === null ? carried.snippetsCompleted : `${metrics.timeProgressPct}%`}
          </p>
        </div>
      </div>

      {/* Manuscript Snippet Sheet */}
      <section
        className={`paper-sheet mt-3.5 rounded-sm overflow-hidden transition-colors duration-300 ${
          snippetFlash ? 'ring-1 ring-gold-deep/60' : ''
        }`}
      >
        <div className="border-b border-rule bg-paper-alt/40 px-5 py-3 sm:px-6 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-[11px] tracking-[0.14em] text-ink-muted">
              Snippet {carried.snippetsCompleted + 1} · {langMeta.name} · {currentSnippet.category} · {currentSnippet.difficulty}
            </p>
            <h1 className="mt-0.5 font-display text-xl font-semibold text-ink" data-testid="unlimited-snippet-title">
              {currentSnippet.title}
            </h1>
          </div>
          <span className="text-xs text-ink-muted">
            {currentSnippet.description}
          </span>
        </div>

        {/* Continuous time or snippet progress line */}
        <div className="h-1 w-full bg-paper-alt">
          <div
            className="h-full bg-gold-deep transition-all duration-150"
            style={{
              width: `${
                targetDurationSeconds !== null
                  ? metrics.timeProgressPct
                  : targetCode.length > 0
                  ? Math.min(100, Math.round((typed.length / targetCode.length) * 100))
                  : 0
              }%`,
            }}
          />
        </div>

        <div
          ref={codeContainerRef}
          onClick={() => inputRef.current?.focus()}
          className="relative max-h-[260px] overflow-y-auto px-4 py-4 sm:px-6 cursor-text manuscript-ruled"
          style={{ fontSize: `${settings.fontSize}px`, lineHeight: '2.15rem' }}
        >
          <textarea
            ref={inputRef}
            data-testid="unlimited-typing-input"
            aria-label={`Type the unlimited ${langMeta.name} code snippet here`}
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
              const isActiveLine = lineIdx === activeLineIndex;
              const lineChars = line.text.split('');
              const newlineGlobalIndex = line.start + line.text.length;
              const hasNewline = lineIdx < lines.length - 1;

              return (
                <div
                  key={`${currentSnippet.id}-${lineIdx}`}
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
                    {lineChars.map((ch, colIdx) => {
                      const globalIdx = line.start + colIdx;
                      const isTyped = globalIdx < typed.length;
                      const isCurrent = globalIdx === typed.length;
                      const typedChar = typed[globalIdx];
                      const isCorrect = isTyped && typedChar === ch;
                      const isError = isTyped && typedChar !== ch;
                      const synClass = SYNTAX_CLASS[syntaxMap[globalIdx]] ?? 'text-ink';

                      let charStyle = synClass;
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

                      return (
                        <span
                          key={colIdx}
                          ref={isCurrent ? caretRef : undefined}
                          className={`relative inline ${charStyle}`}
                        >
                          {ch === ' ' ? '\u00A0' : ch}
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
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-paper-alt/30 px-5 py-2.5 text-xs text-ink-muted">
          <span>
            {snippetFlash
              ? 'Next snippet loaded — keep typing without losing momentum.'
              : startTime === null
              ? 'Begin typing to start the clock automatically · Finishing a snippet loads the next one seamlessly.'
              : 'Continuous mode active · Timer never resets between snippets · Tab inserts 2 spaces'}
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
