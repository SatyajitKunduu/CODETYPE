import React, { useState } from 'react';
import { Trash2, Volume2 } from 'lucide-react';
import type { SoundEventKind, SoundStyle, ThemeIntensity, UserSettings } from '../types';
import { SOUND_STYLE_OPTIONS, isSoundAudible } from '../utils/soundConfig';
import { playSound, unlockAudio } from '../utils/sound';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (partial: Partial<UserSettings>) => void;
  onResetProgress: () => void;
}

interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  id,
  label,
  description,
  checked,
  disabled = false,
  onChange,
}) => (
  <div className={`flex items-center justify-between gap-6 py-4 ${disabled ? 'opacity-55' : ''}`}>
    <div>
      <label
        htmlFor={id}
        className={`block text-sm font-medium text-ink ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      >
        {label}
      </label>
      <p className="mt-0.5 text-xs text-ink-muted">{description}</p>
    </div>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep ${
        disabled ? 'cursor-not-allowed' : 'cursor-pointer'
      } ${
        checked
          ? 'border-gold-deep bg-gold-deep'
          : 'border-rule bg-paper-alt'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-paper shadow-xs transition-transform ${
          checked ? 'translate-x-5.5' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

const PREVIEW_EVENTS: Array<{ id: SoundEventKind; label: string }> = [
  { id: 'key', label: 'Keypress' },
  { id: 'shift', label: 'Shift + Key' },
  { id: 'space', label: 'Spacebar' },
  { id: 'enter', label: 'Enter' },
  { id: 'backspace', label: 'Backspace' },
  { id: 'tab', label: 'Tab' },
  { id: 'error', label: 'Error' },
  { id: 'complete', label: 'Complete' },
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const audible = isSoundAudible(settings);

  const handlePreview = (kind: SoundEventKind, styleOverride?: SoundStyle) => {
    unlockAudio();
    const previewPrefs = {
      ...settings,
      soundEnabled: true,
      soundStyle:
        styleOverride ??
        (settings.soundStyle === 'silent' ? 'mechanical' : settings.soundStyle),
      soundVolume: settings.soundVolume === 0 ? 70 : settings.soundVolume,
      specialKeySounds: true,
      errorSoundEnabled: true,
      completionSoundEnabled: true,
    };
    playSound(kind, previewPrefs);
  };

  const handleSelectStyle = (style: SoundStyle) => {
    unlockAudio();
    onUpdateSettings({
      soundStyle: style,
      soundEnabled: style !== 'silent',
    });
    if (style !== 'silent') {
      playSound('key', { ...settings, soundEnabled: true, soundStyle: style });
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="border-b border-rule pb-6">
        <p className="text-xs font-medium tracking-[0.16em] text-ink-muted">
          Preferences · Persisted Locally
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          Workspace Settings
        </h1>
        <p className="mt-3 text-base text-ink-muted">
          Tailor acoustic feedback, the typing desk, paper warmth, and strictness rules to match your study habit.
        </p>
      </div>

      {/* Dedicated Sound Settings Section */}
      <section className="paper-sheet mt-8 rounded-sm p-6" aria-labelledby="sound-settings-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-3">
          <div>
            <h2 id="sound-settings-heading" className="font-display text-xl font-semibold text-ink">
              Sound Settings
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              Preloaded mechanical switch audio · Zero-latency playback · Respects autoplay rules
            </p>
          </div>
          <span className="font-code text-xs text-gold-deep tabular-nums">
            {audible ? `Active · ${settings.soundVolume}%` : 'Muted'}
          </span>
        </div>

        <div className="divide-y divide-rule/70">
          <ToggleRow
            id="setting-sound"
            label="Typing Sound"
            description="Play crisp, low-latency mechanical keyboard feedback on every keypress."
            checked={settings.soundEnabled && settings.soundStyle !== 'silent'}
            onChange={(enabled) => {
              if (enabled) unlockAudio();
              onUpdateSettings({
                soundEnabled: enabled,
                soundStyle:
                  enabled && settings.soundStyle === 'silent'
                    ? 'mechanical'
                    : settings.soundStyle,
              });
            }}
          />

          {/* Volume Slider */}
          <div className={`py-4 ${!settings.soundEnabled || settings.soundStyle === 'silent' ? 'opacity-55' : ''}`}>
            <div className="flex items-center justify-between">
              <label htmlFor="setting-volume" className="text-sm font-medium text-ink">
                Sound Volume
              </label>
              <span className="font-code text-sm text-gold-deep tabular-nums" data-testid="sound-volume-value">
                {settings.soundVolume}%
              </span>
            </div>
            <input
              id="setting-volume"
              type="range"
              min={0}
              max={100}
              step={1}
              value={settings.soundVolume}
              disabled={!settings.soundEnabled || settings.soundStyle === 'silent'}
              onChange={(e) => {
                unlockAudio();
                onUpdateSettings({ soundVolume: Number(e.target.value) });
              }}
              className="mt-3 w-full accent-gold-deep cursor-pointer disabled:cursor-not-allowed"
            />
            <div className="mt-1.5 flex justify-between text-xs text-ink-muted font-code">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Sound Style Selector */}
          <div className="py-4">
            <p className="text-sm font-medium text-ink">Sound Style</p>
            <p className="mt-0.5 text-xs text-ink-muted">
              Choose your mechanical keyboard profile. Defaults to Mechanical Keyboard.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Sound style">
              {SOUND_STYLE_OPTIONS.map((option) => {
                const selected =
                  settings.soundStyle === option.id &&
                  (option.id === 'silent' || settings.soundEnabled);
                return (
                  <div
                    key={option.id}
                    className={`rounded-sm border p-3.5 transition-colors flex flex-col justify-between gap-2.5 ${
                      selected
                        ? 'border-gold-deep bg-gold/15'
                        : 'border-rule bg-parchment/50 hover:border-gold'
                    }`}
                  >
                    <button
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleSelectStyle(option.id)}
                      className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep"
                    >
                      <p className="text-sm font-semibold text-ink">{option.label}</p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                        {option.description}
                      </p>
                    </button>
                    {option.id !== 'silent' && (
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            unlockAudio();
                            handlePreview('key', option.id);
                            window.setTimeout(() => handlePreview('shift', option.id), 110);
                            window.setTimeout(() => handlePreview('space', option.id), 230);
                            window.setTimeout(() => handlePreview('enter', option.id), 360);
                          }}
                          aria-label={`Preview ${option.label}`}
                          className="inline-flex items-center gap-1 rounded-sm border border-rule bg-paper px-2.5 py-1 text-[11px] font-medium text-ink hover:border-gold-deep cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Volume2 className="h-3 w-3 text-gold-deep" aria-hidden="true" />
                          Preview
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <ToggleRow
            id="setting-special-keys"
            label="Special Key Sounds"
            description="Distinct acoustic feedback for Spacebar, Enter, Backspace, Tab, and Shift combinations."
            checked={settings.specialKeySounds}
            disabled={!audible}
            onChange={(specialKeySounds) => onUpdateSettings({ specialKeySounds })}
          />
          <ToggleRow
            id="setting-error-sound"
            label="Error Sound"
            description="Soft muted double-thump cue when pressing an incorrect key."
            checked={settings.errorSoundEnabled}
            disabled={!audible}
            onChange={(errorSoundEnabled) => onUpdateSettings({ errorSoundEnabled })}
          />
          <ToggleRow
            id="setting-complete-sound"
            label="Completion Sound"
            description="Refined acoustic chime chord when completing a coding exercise."
            checked={settings.completionSoundEnabled}
            disabled={!audible}
            onChange={(completionSoundEnabled) => onUpdateSettings({ completionSoundEnabled })}
          />

          {/* Interactive Audition Strip */}
          <div className="pt-4">
            <div className="flex items-center gap-2 text-xs text-ink-muted mb-2.5">
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Test individual keys ({settings.soundStyle === 'silent' ? 'Mechanical Keyboard preview' : SOUND_STYLE_OPTIONS.find((o) => o.id === settings.soundStyle)?.label})
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {PREVIEW_EVENTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handlePreview(item.id)}
                  className="rounded-sm border border-rule bg-parchment/70 px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-gold-deep hover:bg-paper cursor-pointer whitespace-nowrap shrink-0"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Typing & Editor Preferences */}
      <section className="paper-sheet mt-6 rounded-sm px-6 py-2">
        <h2 className="border-b border-rule py-4 font-display text-lg font-semibold text-ink">
          Typing Engine
        </h2>
        <div className="divide-y divide-rule/70">
          <ToggleRow
            id="setting-caret"
            label="Caret Blink"
            description="Subtle blinking highlight on the next expected character."
            checked={settings.caretBlink}
            onChange={(caretBlink) => onUpdateSettings({ caretBlink })}
          />
          <ToggleRow
            id="setting-keyboard"
            label="Show Virtual Keyboard"
            description="Display the interactive QWERTY guide beneath the code manuscript."
            checked={settings.showKeyboard}
            onChange={(showKeyboard) => onUpdateSettings({ showKeyboard })}
          />
          <ToggleRow
            id="setting-strict"
            label="Strict Typing Mode"
            description="Require pressing the correct key before the cursor advances past a mistake."
            checked={settings.strictMode}
            onChange={(strictMode) => onUpdateSettings({ strictMode })}
          />
          <ToggleRow
            id="setting-highlight-errors"
            label="Highlight Errors"
            description="Underline and tint mistyped characters in muted crimson ink."
            checked={settings.highlightErrors}
            onChange={(highlightErrors) => onUpdateSettings({ highlightErrors })}
          />
          <ToggleRow
            id="setting-autoscroll"
            label="Auto-Scroll Active Line"
            description="Keep the current line comfortably visible inside longer exercises."
            checked={settings.autoScroll}
            onChange={(autoScroll) => onUpdateSettings({ autoScroll })}
          />
        </div>
      </section>

      {/* Appearance & Timing */}
      <section className="paper-sheet mt-6 rounded-sm p-6 space-y-6">
        <h2 className="border-b border-rule pb-3 font-display text-lg font-semibold text-ink">
          Paper &amp; Typography
        </h2>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="setting-font-size" className="text-sm font-medium text-ink">
              Code Editor Font Size
            </label>
            <span className="font-code text-sm text-gold-deep tabular-nums">
              {settings.fontSize}px
            </span>
          </div>
          <input
            id="setting-font-size"
            type="range"
            min={14}
            max={22}
            step={1}
            value={settings.fontSize}
            onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
            className="mt-3 w-full accent-gold-deep cursor-pointer"
          />
          <div className="mt-2 flex justify-between text-xs text-ink-muted font-code">
            <span>14px</span>
            <span>18px</span>
            <span>22px</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-ink" htmlFor="setting-duration">
            Time Challenge Duration
          </label>
          <select
            id="setting-duration"
            value={settings.testDuration}
            onChange={(e) => onUpdateSettings({ testDuration: Number(e.target.value) })}
            className="mt-2 w-full rounded-sm border border-rule bg-parchment px-3 py-2 text-sm text-ink focus:border-gold-deep focus:outline-none cursor-pointer"
          >
            <option value={30}>30 Seconds</option>
            <option value={60}>60 Seconds</option>
            <option value={120}>2 Minutes</option>
            <option value={180}>3 Minutes</option>
          </select>
        </div>

        <div>
          <p className="text-sm font-medium text-ink">Paper Theme Intensity</p>
          <div className="mt-2 grid grid-cols-3 gap-3">
            {([
              { id: 'light', label: 'Light Ivory', swatch: '#FAF6EE' },
              { id: 'warm', label: 'Archival Cream', swatch: '#F3EBDD' },
              { id: 'deep', label: 'Aged Sepia', swatch: '#E8DBC5' },
            ] as Array<{ id: ThemeIntensity; label: string; swatch: string }>).map((opt) => {
              const active = settings.themeIntensity === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ themeIntensity: opt.id })}
                  className={`flex flex-col items-center gap-2 rounded-sm border p-3 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'border-gold-deep bg-gold/15 text-ink'
                      : 'border-rule bg-paper text-ink-muted hover:border-gold'
                  }`}
                >
                  <span
                    className="h-6 w-full rounded-xs border border-rule"
                    style={{ backgroundColor: opt.swatch }}
                    aria-hidden="true"
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Offline Application & Data */}
      <section className="paper-sheet mt-6 rounded-sm p-6 space-y-6">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">
            Offline Application
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Install CODETYPE for distraction-free offline practice on your device.
          </p>
          <div className="mt-4">
            <PWAInstallButton />
          </div>
        </div>

        <div className="border-t border-rule pt-6">
          <h2 className="font-display text-lg font-semibold text-ink">
            Reset Local Progress
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            Permanently clears all saved sessions, streaks, and symbol accuracy records from this browser.
          </p>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-sm border border-error-ink/50 bg-paper px-4 py-2 text-sm font-medium text-error-ink hover:bg-error-ink/10 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Clear Record Book
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-sm bg-error-ink px-4 py-2 text-sm font-semibold text-paper hover:opacity-90 cursor-pointer"
              >
                Confirm Clear All Data
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-sm border border-rule bg-paper px-4 py-2 text-sm text-ink-muted hover:text-ink cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
