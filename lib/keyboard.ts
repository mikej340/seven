// Physical-keyboard play: letters, Backspace, Enter and Space, as in the
// Spelling Bee. Kept free of the DOM so the key rules can be tested directly.

export type KeyboardAction =
  | { type: "letter"; letter: string }
  | { type: "delete" }
  | { type: "submit" }
  | { type: "shuffle" };

export type KeyPress = {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  /** The key is held down and repeating. */
  repeat: boolean;
  /** Focus is on a button or link, which Enter and Space already activate. */
  onControl: boolean;
  /** Focus is in a field that takes text, such as an input. */
  inTextField: boolean;
};

/**
 * What a key press does in the game, or null to leave it to the browser.
 * Only the puzzle's letters are typed; other letters are ignored, so a word
 * can never contain a letter the player could not have tapped.
 */
export function keyboardAction(press: KeyPress, letters: ReadonlySet<string>): KeyboardAction | null {
  if (press.ctrlKey || press.metaKey || press.altKey || press.inTextField) return null;
  if (press.key === "Backspace") return { type: "delete" };
  // Holding Backspace deletes letter after letter; other keys act once.
  if (press.repeat) return null;
  if (press.key === "Enter") return press.onControl ? null : { type: "submit" };
  if (press.key === " ") return press.onControl ? null : { type: "shuffle" };
  if (press.key.length === 1) {
    const letter = press.key.toUpperCase();
    if (letters.has(letter)) return { type: "letter", letter };
  }
  return null;
}

/** Reads a key press, including where focus is, from a browser event. */
export function readKeyPress(event: KeyboardEvent): KeyPress {
  const target = event.target instanceof Element ? event.target : null;
  return {
    key: event.key,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
    altKey: event.altKey,
    repeat: event.repeat,
    onControl: target?.closest("button, a[href], summary, [role='button']") != null,
    inTextField: target?.closest("input, textarea, select, [contenteditable='true']") != null,
  };
}

/**
 * For a game button's mousedown: a mouse click leaves focus where it was, so a
 * later Enter submits the word instead of pressing that button again. Keyboard
 * focus (Tab) is unaffected.
 */
export const keepFocusOnClick = (event: { preventDefault: () => void }) => event.preventDefault();
