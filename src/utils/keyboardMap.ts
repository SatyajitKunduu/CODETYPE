export interface KeyDef {
  code: string;
  label: string;
  shiftLabel?: string;
  width?: number; // flex basis multiplier, default 1
  isSpecial?: boolean;
  isProgrammingSymbol?: boolean;
  isModifier?: boolean;
}

export const KEYBOARD_ROWS: KeyDef[][] = [
  [
    { code: 'Backquote', label: '`', shiftLabel: '~', isProgrammingSymbol: true },
    { code: 'Digit1', label: '1', shiftLabel: '!', isProgrammingSymbol: true },
    { code: 'Digit2', label: '2', shiftLabel: '@', isProgrammingSymbol: true },
    { code: 'Digit3', label: '3', shiftLabel: '#', isProgrammingSymbol: true },
    { code: 'Digit4', label: '4', shiftLabel: '$', isProgrammingSymbol: true },
    { code: 'Digit5', label: '5', shiftLabel: '%', isProgrammingSymbol: true },
    { code: 'Digit6', label: '6', shiftLabel: '^', isProgrammingSymbol: true },
    { code: 'Digit7', label: '7', shiftLabel: '&', isProgrammingSymbol: true },
    { code: 'Digit8', label: '8', shiftLabel: '*', isProgrammingSymbol: true },
    { code: 'Digit9', label: '9', shiftLabel: '(', isProgrammingSymbol: true },
    { code: 'Digit0', label: '0', shiftLabel: ')', isProgrammingSymbol: true },
    { code: 'Minus', label: '-', shiftLabel: '_', isProgrammingSymbol: true },
    { code: 'Equal', label: '=', shiftLabel: '+', isProgrammingSymbol: true },
    { code: 'Backspace', label: 'Backspace', width: 2, isSpecial: true },
  ],
  [
    { code: 'Tab', label: 'Tab', width: 1.5, isSpecial: true },
    { code: 'KeyQ', label: 'q', shiftLabel: 'Q' },
    { code: 'KeyW', label: 'w', shiftLabel: 'W' },
    { code: 'KeyE', label: 'e', shiftLabel: 'E' },
    { code: 'KeyR', label: 'r', shiftLabel: 'R' },
    { code: 'KeyT', label: 't', shiftLabel: 'T' },
    { code: 'KeyY', label: 'y', shiftLabel: 'Y' },
    { code: 'KeyU', label: 'u', shiftLabel: 'U' },
    { code: 'KeyI', label: 'i', shiftLabel: 'I' },
    { code: 'KeyO', label: 'o', shiftLabel: 'O' },
    { code: 'KeyP', label: 'p', shiftLabel: 'P' },
    { code: 'BracketLeft', label: '[', shiftLabel: '{', isProgrammingSymbol: true },
    { code: 'BracketRight', label: ']', shiftLabel: '}', isProgrammingSymbol: true },
    { code: 'Backslash', label: '\\', shiftLabel: '|', width: 1.5, isProgrammingSymbol: true },
  ],
  [
    { code: 'CapsLock', label: 'Caps', width: 1.8, isSpecial: true },
    { code: 'KeyA', label: 'a', shiftLabel: 'A' },
    { code: 'KeyS', label: 's', shiftLabel: 'S' },
    { code: 'KeyD', label: 'd', shiftLabel: 'D' },
    { code: 'KeyF', label: 'f', shiftLabel: 'F' },
    { code: 'KeyG', label: 'g', shiftLabel: 'G' },
    { code: 'KeyH', label: 'h', shiftLabel: 'H' },
    { code: 'KeyJ', label: 'j', shiftLabel: 'J' },
    { code: 'KeyK', label: 'k', shiftLabel: 'K' },
    { code: 'KeyL', label: 'l', shiftLabel: 'L' },
    { code: 'Semicolon', label: ';', shiftLabel: ':', isProgrammingSymbol: true },
    { code: 'Quote', label: "'", shiftLabel: '"', isProgrammingSymbol: true },
    { code: 'Enter', label: 'Enter', width: 2.2, isSpecial: true },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', width: 2.3, isSpecial: true, isModifier: true },
    { code: 'KeyZ', label: 'z', shiftLabel: 'Z' },
    { code: 'KeyX', label: 'x', shiftLabel: 'X' },
    { code: 'KeyC', label: 'c', shiftLabel: 'C' },
    { code: 'KeyV', label: 'v', shiftLabel: 'V' },
    { code: 'KeyB', label: 'b', shiftLabel: 'B' },
    { code: 'KeyN', label: 'n', shiftLabel: 'N' },
    { code: 'KeyM', label: 'm', shiftLabel: 'M' },
    { code: 'Comma', label: ',', shiftLabel: '<', isProgrammingSymbol: true },
    { code: 'Period', label: '.', shiftLabel: '>', isProgrammingSymbol: true },
    { code: 'Slash', label: '/', shiftLabel: '?', isProgrammingSymbol: true },
    { code: 'ShiftRight', label: 'Shift', width: 2.7, isSpecial: true, isModifier: true },
  ],
  [
    { code: 'Space', label: 'Space', width: 6.5, isSpecial: true },
  ],
];

const LEFT_HAND_CODES = new Set([
  'Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6',
  'Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT',
  'CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG',
  'ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB',
]);

export interface TargetKeyMapping {
  code: string;
  needsShift: boolean;
  shiftCode: 'ShiftLeft' | 'ShiftRight' | null;
  displayLabel: string;
}

export function getTargetKeyMapping(char: string): TargetKeyMapping | null {
  if (!char) return null;
  if (char === '\n') {
    return { code: 'Enter', needsShift: false, shiftCode: null, displayLabel: 'Enter' };
  }
  if (char === '\t') {
    return { code: 'Tab', needsShift: false, shiftCode: null, displayLabel: 'Tab' };
  }
  if (char === ' ') {
    return { code: 'Space', needsShift: false, shiftCode: null, displayLabel: 'Space' };
  }

  for (const row of KEYBOARD_ROWS) {
    for (const key of row) {
      if (key.isSpecial) continue;
      if (key.label === char) {
        return {
          code: key.code,
          needsShift: false,
          shiftCode: null,
          displayLabel: char.toUpperCase() === char ? char : key.label.toUpperCase(),
        };
      }
      if (key.shiftLabel === char) {
        const shiftCode = LEFT_HAND_CODES.has(key.code) ? 'ShiftRight' : 'ShiftLeft';
        return {
          code: key.code,
          needsShift: true,
          shiftCode,
          displayLabel: `Shift + ${key.label.toUpperCase()} → ${char}`,
        };
      }
    }
  }
  return null;
}

export function getKeyCodeFromChar(char: string): string | null {
  const mapped = getTargetKeyMapping(char);
  return mapped ? mapped.code : null;
}

export const TRACKED_PROGRAMMING_SYMBOLS = [
  '{', '}', '[', ']', '(', ')', '<', '>',
  ';', ':', "'", '"', '`', '/', '\\', '|',
  '&', '!', '=', '+', '-', '*', '%', '?',
  '#', '@', '$', '_', '^', '~',
];
