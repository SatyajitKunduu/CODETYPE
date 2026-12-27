import React from 'react';
import { KEYBOARD_ROWS, getTargetKeyMapping } from '../utils/keyboardMap';

interface VirtualKeyboardProps {
  targetChar: string;
  lastPressedCode?: string | null;
  lastPressedStatus?: 'correct' | 'error' | null;
  highlightSymbols?: boolean;
  interactiveInspect?: boolean;
  onInspectKey?: (label: string, shiftLabel?: string) => void;
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  targetChar,
  lastPressedCode = null,
  lastPressedStatus = null,
  highlightSymbols = true,
  interactiveInspect = false,
  onInspectKey,
}) => {
  const mapping = getTargetKeyMapping(targetChar);

  return (
    <div
      className="paper-sheet rounded-sm px-3 py-2.5 sm:px-4 sm:py-3 select-none"
      aria-label="Virtual QWERTY keyboard"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium text-ink">
            {mapping
              ? `Next key: ${mapping.displayLabel}`
              : interactiveInspect
              ? 'Click any key to inspect its programming symbol'
              : 'Keyboard Ready'}
          </span>
          {mapping?.needsShift && (
            <span className="font-code text-gold-deep">
              Hold {mapping.shiftCode === 'ShiftLeft' ? 'Left Shift' : 'Right Shift'}
            </span>
          )}
        </div>
        <div className="hidden sm:flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 border border-gold-deep bg-gold/30" aria-hidden="true" />
            Target
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 border border-success-ink bg-success-ink/20" aria-hidden="true" />
            Correct
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 border border-error-ink bg-error-ink/20" aria-hidden="true" />
            Error
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 border border-rule bg-paper-alt" aria-hidden="true" />
            Symbol Key
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-4xl space-y-1 overflow-x-auto pb-0.5">
        <div className="min-w-[600px] space-y-1">
          {KEYBOARD_ROWS.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-1">
              {row.map((key) => {
                const isTarget = mapping?.code === key.code;
                const isShiftTarget =
                  mapping?.needsShift && mapping.shiftCode === key.code;
                const isLastCorrect =
                  lastPressedCode === key.code && lastPressedStatus === 'correct';
                const isLastError =
                  lastPressedCode === key.code && lastPressedStatus === 'error';

                let keyClasses =
                  'bg-paper border-rule text-ink hover:border-gold';
                if (highlightSymbols && key.isProgrammingSymbol) {
                  keyClasses = 'bg-paper-alt/65 border-rule text-ink';
                }
                if (isLastError) {
                  keyClasses =
                    'bg-error-ink/20 border-error-ink text-error-ink font-semibold';
                } else if (isLastCorrect) {
                  keyClasses =
                    'bg-success-ink/20 border-success-ink text-success-ink font-semibold';
                } else if (isTarget || isShiftTarget) {
                  keyClasses =
                    'bg-gold/30 border-gold-deep text-ink font-semibold ring-1 ring-gold-deep/60';
                }

                const widthStyle = { flex: `${key.width ?? 1} 1 0%` };

                if (interactiveInspect) {
                  return (
                    <button
                      key={key.code}
                      type="button"
                      style={widthStyle}
                      onClick={() => onInspectKey?.(key.label, key.shiftLabel)}
                      className={`relative flex h-9 sm:h-10 flex-col items-center justify-center rounded-sm border font-code transition-all duration-100 cursor-pointer ${keyClasses}`}
                    >
                      {key.shiftLabel && !key.isSpecial && key.shiftLabel !== key.label.toUpperCase() && (
                        <span className="text-[10px] leading-none opacity-75">
                          {key.shiftLabel}
                        </span>
                      )}
                      <span className={`${key.isSpecial ? 'text-[10px] font-body' : 'text-xs sm:text-sm'} leading-tight`}>
                        {key.label}
                      </span>
                    </button>
                  );
                }

                return (
                  <div
                    key={key.code}
                    style={widthStyle}
                    data-key-code={key.code}
                    data-target={isTarget || isShiftTarget ? 'true' : undefined}
                    className={`relative flex h-8 sm:h-9 flex-col items-center justify-center rounded-sm border font-code transition-colors duration-100 ${keyClasses}`}
                  >
                    {key.shiftLabel && !key.isSpecial && key.shiftLabel !== key.label.toUpperCase() && (
                      <span className="text-[9px] sm:text-[10px] leading-none opacity-70">
                        {key.shiftLabel}
                      </span>
                    )}
                    <span className={`${key.isSpecial ? 'text-[10px] font-body' : 'text-xs sm:text-sm'} leading-tight`}>
                      {key.label}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
