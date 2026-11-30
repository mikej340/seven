import assert from "node:assert/strict";
import test from "node:test";

import { keepFocusOnClick, keyboardAction, type KeyPress } from "../lib/keyboard.ts";

const letters = new Set(["A", "B", "M", "O", "R", "T", "H"]);
const press = (key: string, overrides: Partial<KeyPress> = {}): KeyPress => ({
  key,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  repeat: false,
  onControl: false,
  inTextField: false,
  ...overrides,
});

test("puzzle letters are typed in upper case; other letters and keys are ignored", () => {
  assert.deepEqual(keyboardAction(press("m"), letters), { type: "letter", letter: "M" });
  assert.deepEqual(keyboardAction(press("M"), letters), { type: "letter", letter: "M" });
  assert.equal(keyboardAction(press("z"), letters), null);
  assert.equal(keyboardAction(press("1"), letters), null);
  assert.equal(keyboardAction(press("Tab"), letters), null);
  assert.equal(keyboardAction(press("Escape"), letters), null);
  assert.equal(keyboardAction(press("ArrowLeft"), letters), null);
});

test("Backspace deletes, Enter submits and Space shuffles", () => {
  assert.deepEqual(keyboardAction(press("Backspace"), letters), { type: "delete" });
  assert.deepEqual(keyboardAction(press("Enter"), letters), { type: "submit" });
  assert.deepEqual(keyboardAction(press(" "), letters), { type: "shuffle" });
});

test("a focused button or link keeps its own Enter and Space", () => {
  assert.equal(keyboardAction(press("Enter", { onControl: true }), letters), null);
  assert.equal(keyboardAction(press(" ", { onControl: true }), letters), null);
  // Letters and Backspace still reach the word.
  assert.deepEqual(keyboardAction(press("a", { onControl: true }), letters), { type: "letter", letter: "A" });
  assert.deepEqual(keyboardAction(press("Backspace", { onControl: true }), letters), { type: "delete" });
});

test("shortcuts and typing in text fields are left to the browser", () => {
  for (const modifier of ["ctrlKey", "metaKey", "altKey"] as const) {
    assert.equal(keyboardAction(press("a", { [modifier]: true }), letters), null, modifier);
    assert.equal(keyboardAction(press("Backspace", { [modifier]: true }), letters), null, modifier);
  }
  for (const key of ["a", "Backspace", "Enter", " "]) {
    assert.equal(keyboardAction(press(key, { inTextField: true }), letters), null, key);
  }
});

test("only Backspace repeats while held", () => {
  assert.deepEqual(keyboardAction(press("Backspace", { repeat: true }), letters), { type: "delete" });
  assert.equal(keyboardAction(press("a", { repeat: true }), letters), null);
  assert.equal(keyboardAction(press("Enter", { repeat: true }), letters), null);
  assert.equal(keyboardAction(press(" ", { repeat: true }), letters), null);
});

test("keepFocusOnClick stops a mouse press moving focus", () => {
  let prevented = false;
  keepFocusOnClick({ preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
});
