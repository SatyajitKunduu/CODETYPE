import { useCallback, useEffect, useState } from 'react';
import type {
  Exercise,
  LanguageId,
  PracticeMode,
  StoredProgress,
  TypingSession,
  UserSettings,
  ViewId,
} from './types';
import {
  ALL_EXERCISES,
  findNextExercise,
  getExercisesForLanguage,
} from './data/exercises';
import {
  appendSession,
  clearAllProgress,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { DashboardView } from './components/DashboardView';
import { LanguagesView } from './components/LanguagesView';
import { PracticeView } from './components/PracticeView';
import { UnlimitedPracticeView } from './components/UnlimitedPracticeView';
import { SymbolsView } from './components/SymbolsView';
import { ResultsView } from './components/ResultsView';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';

export default function App() {
  const [view, setView] = useState<ViewId>('dashboard');
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [progress, setProgress] = useState<StoredProgress>(() => loadProgress());
  const [activeExercise, setActiveExercise] = useState<Exercise>(() => {
    const py = getExercisesForLanguage('python');
    return py[0] ?? ALL_EXERCISES[0];
  });
  const [activeMode, setActiveMode] = useState<PracticeMode>('beginner');
  const [lastSession, setLastSession] = useState<TypingSession | null>(null);

  // Apply theme intensity token cleanly to documentElement
  useEffect(() => {
    document.documentElement.setAttribute('data-theme-intensity', settings.themeIntensity);
  }, [settings.themeIntensity]);

  // Persist settings whenever updated
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Persist progress whenever updated
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Scroll to top on view switch
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [view]);

  const handleUpdateSettings = useCallback((partial: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const handleSelectLanguage = useCallback((language: LanguageId) => {
    const pool = getExercisesForLanguage(language);
    if (pool.length > 0) {
      setActiveExercise(pool[0]);
      setActiveMode(
        pool[0].difficulty === 'Beginner'
          ? 'beginner'
          : pool[0].difficulty === 'Intermediate'
          ? 'intermediate'
          : 'advanced'
      );
      setView('practice');
    }
  }, []);

  const handleSelectExercise = useCallback((exercise: Exercise, mode?: PracticeMode) => {
    setActiveExercise(exercise);
    if (mode) {
      setActiveMode(mode);
    } else if (exercise.language === 'symbols') {
      setActiveMode('symbol');
    } else if (exercise.language === 'custom') {
      setActiveMode('custom');
    } else {
      setActiveMode(
        exercise.difficulty === 'Beginner'
          ? 'beginner'
          : exercise.difficulty === 'Intermediate'
          ? 'intermediate'
          : 'advanced'
      );
    }
    setView('practice');
  }, []);

  const handleCompleteSession = useCallback((session: TypingSession) => {
    setProgress((prev) => appendSession(prev, session));
    setLastSession(session);
    setView('results');
  }, []);

  const handleUpdateCustomDraft = useCallback((code: string) => {
    setProgress((prev) => ({ ...prev, customCodeDraft: code }));
  }, []);

  const handleResetProgress = useCallback(() => {
    const empty = clearAllProgress();
    setProgress(empty);
    setLastSession(null);
  }, []);

  const handleStartPracticing = useCallback(() => {
    setView('languages');
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-parchment text-ink">
      <Navbar
        activeView={view}
        onNavigate={setView}
        onStartPracticing={handleStartPracticing}
      />

      <main className="flex-1">
        {view === 'dashboard' && (
          <DashboardView
            progress={progress}
            onStartPracticing={handleStartPracticing}
            onSelectLanguage={handleSelectLanguage}
            onNavigate={setView}
          />
        )}

        {view === 'languages' && (
          <LanguagesView
            progress={progress}
            onSelectLanguage={handleSelectLanguage}
          />
        )}

        {view === 'practice' && (
          <PracticeView
            exercise={activeExercise}
            mode={activeMode}
            settings={settings}
            customDraft={progress.customCodeDraft}
            onUpdateCustomDraft={handleUpdateCustomDraft}
            onUpdateSettings={handleUpdateSettings}
            onSelectExercise={handleSelectExercise}
            onSelectLanguage={handleSelectLanguage}
            onCompleteSession={handleCompleteSession}
            onBack={() => setView('languages')}
          />
        )}

        {view === 'unlimited' && (
          <UnlimitedPracticeView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onSaveSession={(session) =>
              setProgress((prev) => appendSession(prev, session))
            }
            onBackToDashboard={() => setView('dashboard')}
          />
        )}

        {view === 'symbols' && (
          <SymbolsView
            progress={progress}
            onStartDrill={(drill) => handleSelectExercise(drill, 'symbol')}
          />
        )}

        {view === 'results' && lastSession && (
          <ResultsView
            session={lastSession}
            previousSessions={progress.sessions}
            onTryAgain={() => setView('practice')}
            onNextExercise={() => handleSelectExercise(findNextExercise(activeExercise))}
            onBackToDashboard={() => setView('dashboard')}
          />
        )}

        {view === 'results' && !lastSession && (
          <DashboardView
            progress={progress}
            onStartPracticing={handleStartPracticing}
            onSelectLanguage={handleSelectLanguage}
            onNavigate={setView}
          />
        )}

        {view === 'progress' && (
          <ProgressView
            progress={progress}
            onStartPracticing={handleStartPracticing}
          />
        )}

        {view === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      <footer className="border-t border-rule bg-parchment/70 py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-ink-muted sm:flex-row sm:px-6 lg:px-8">
          <p className="font-display tracking-[0.14em] text-ink font-semibold">
            CODETYPE — The Art of Typing Code.
          </p>
          <p>
            All progress is stored locally in your browser · Eleven programming languages
          </p>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
}
