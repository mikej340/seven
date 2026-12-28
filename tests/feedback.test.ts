import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  BRITISH_WORD_LIST_NOTE,
  explainReviewedWord,
  NO_PUZZLE,
  normalizeSuggestedWord,
  parseFeedbackPrefill,
  reviewedWordMessage,
  sendWordSuggestion,
  suggestionEndpoint,
  validateFeedback,
  validateSuggestedWord,
  WORD_SUGGESTION_HELP,
  type FeedbackDraft,
} from "../lib/feedback.ts";
import type { PuzzleManifestEntry } from "../lib/puzzles.ts";

const entries: PuzzleManifestEntry[] = [
  {
    id: "2026-08-08",
    date: "2026-08-08",
    month: "2026-08",
    letters: "abhmort",
    centre: "m",
    wordCount: 42,
    pangramCount: 1,
    maximumScore: 150,
  },
  {
    id: "2026-08-09",
    date: "2026-08-09",
    month: "2026-08",
    letters: "cehiknt",
    centre: "k",
    wordCount: 35,
    pangramCount: 3,
    maximumScore: 154,
  },
];

const draft = (overrides: Partial<FeedbackDraft> = {}): FeedbackDraft => ({
  kind: "general",
  puzzleDate: NO_PUZZLE,
  name: "",
  email: "",
  message: "Useful feedback",
  suggestedWord: "",
  ...overrides,
});

test("prefills a valid contextual word suggestion", () => {
  assert.deepEqual(
    parseFeedbackPrefill(
      "?type=word&puzzle=2026-08-08&word=moth",
      entries,
      "2026-08-09",
    ),
    { kind: "word", puzzleDate: "2026-08-08", suggestedWord: "MOTH" },
  );
});

test("falls back from unknown puzzle dates and ignores words in general mode", () => {
  assert.deepEqual(
    parseFeedbackPrefill(
      "?puzzle=2099-01-01&word=moth",
      entries,
      "2026-08-09",
    ),
    { kind: "general", puzzleDate: "2026-08-09", suggestedWord: "" },
  );
});

test("normalises suggested words without hiding invalid characters", () => {
  assert.equal(normalizeSuggestedWord("  mo-th  "), "MO-TH");
});

test("enforces the selected puzzle rules", () => {
  assert.equal(validateSuggestedWord("moth", entries[0]), null);
  assert.match(validateSuggestedWord("hat", entries[0]) ?? "", /at least 4/);
  assert.match(validateSuggestedWord("boat", entries[0]) ?? "", /centre letter/);
  assert.match(validateSuggestedWord("mother!", entries[0]) ?? "", /letters only/);
  assert.match(validateSuggestedWord("mouth", entries[0]) ?? "", /selected puzzle/);
});

test("requires only the fields relevant to the selected feedback type", () => {
  assert.deepEqual(validateFeedback(draft({ message: "" }), entries), {
    message: "Tell us what you think.",
  });
  assert.deepEqual(
    validateFeedback(draft({ kind: "word", puzzleDate: "2026-08-08", message: "", suggestedWord: "moth" }), entries),
    {},
  );
  assert.ok(validateFeedback(draft({ email: "not-an-email" }), entries).email);
});

test("each reviewed explanation names the word exactly once", () => {
  // The game's popup emphasises the word by finding it in this text.
  for (const outcome of ["accepted", "american-english", "proper-noun", "rejected"] as const) {
    assert.equal(explainReviewedWord("ARMOR", outcome).split("ARMOR").length, 2, outcome);
  }
});

test("explains words that have already been reviewed instead of sending them", () => {
  const reviewed = new Map([
    ["MOTHBOAT", "accepted"],
    ["ARMOR", "american-english"],
    ["MORT", "proper-noun"],
    ["MAMMA", "rejected"],
  ] as const);

  assert.match(reviewedWordMessage(" mothboat ", reviewed) ?? "", /^MOTHBOAT is already in the word list/);
  assert.match(reviewedWordMessage("armor", reviewed) ?? "", /^Seven uses British English/);
  assert.match(reviewedWordMessage("mort", reviewed) ?? "", /^Seven doesn’t include proper nouns.*MORT has been reviewed/);
  assert.equal(reviewedWordMessage("mamma", reviewed), "We’ve already reviewed MAMMA and decided not to include it.");
  assert.equal(reviewedWordMessage("moth", reviewed), null);

  assert.match(validateSuggestedWord("mamma", entries[0], reviewed) ?? "", /already reviewed MAMMA/);
  // Puzzle rules are explained first.
  assert.match(validateSuggestedWord("mamma", entries[1], reviewed) ?? "", /selected puzzle/);
  assert.equal(validateSuggestedWord("moth", entries[0], reviewed), null);
  assert.ok(
    validateFeedback(
      draft({ kind: "word", puzzleDate: "2026-08-08", message: "", suggestedWord: "armor" }),
      entries,
      reviewed,
    ).suggestedWord,
  );
  // General feedback is never blocked by the reviewed list.
  assert.deepEqual(validateFeedback(draft({ message: "Please add ARMOR" }), entries, reviewed), {});
});

test("word suggestions state the British word-list policy above the word field", async () => {
  assert.equal(BRITISH_WORD_LIST_NOTE.lead, "Seven uses a British-English word list.");
  assert.match(BRITISH_WORD_LIST_NOTE.detail, /American spellings such as COLOR or CENTER/);
  assert.match(BRITISH_WORD_LIST_NOTE.detail, /words mainly used in the US/);

  const page = await readFile(new URL("../app/feedback/page.tsx", import.meta.url), "utf8");
  const note = page.indexOf('id="word-list-note"');
  const wordField = page.indexOf('id="suggested-word"');
  assert.ok(note > 0 && note < wordField, "the note comes before the word field");
  // Only word suggestions show it.
  assert.match(page, /draft\.kind === "word" \? \(\s*<p className=\{`\$\{styles\.notice\} \$\{styles\.wordListNote\}`\} id="word-list-note">/);
  assert.match(page, /BRITISH_WORD_LIST_NOTE\.lead/);
  assert.match(page, /BRITISH_WORD_LIST_NOTE\.detail/);
  // Screen readers hear it with the word field, whatever else is shown.
  for (const describedBy of [
    '"word-list-note word-error"',
    '"word-list-note word-help word-notice"',
    '"word-list-note word-help"',
  ]) assert.ok(page.includes(describedBy), describedBy);
});

test("the word field's help line gives the puzzle rules a suggestion must meet", async () => {
  assert.match(WORD_SUGGESTION_HELP, /^Use 4–18 puzzle letters and include the centre letter\. /);
  assert.match(WORD_SUGGESTION_HELP, /Proper nouns/);
  // Nobody types a hyphen, so the rule names words usually written with one.
  assert.match(WORD_SUGGESTION_HELP, /words usually written with a hyphen aren’t accepted\.$/);

  const page = await readFile(new URL("../app/feedback/page.tsx", import.meta.url), "utf8");
  assert.match(page, /<span className=\{styles\.help\} id="word-help">\{WORD_SUGGESTION_HELP\}<\/span>/);
});

test("word suggestions go to the collector's /suggest endpoint", () => {
  assert.equal(suggestionEndpoint("https://collect.playseven.uk/e"), "https://collect.playseven.uk/suggest");
  assert.equal(suggestionEndpoint("http://localhost:8787/e"), "http://localhost:8787/suggest");
  assert.equal(suggestionEndpoint(""), null);
  assert.equal(suggestionEndpoint("not a url"), null);
});

test("sendWordSuggestion posts the suggestion and reports whether the collector took it", async () => {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const result = await sendWordSuggestion(
    "https://collect.playseven.uk/suggest",
    { word: "BONNET", puzzleDate: "2026-12-01", name: "", email: "sam@example.com", message: "A hat.", gotcha: "" },
    async (url, init) => {
      calls.push({ url: String(url), init: init ?? {} });
      return new Response(null, { status: 204 });
    },
  );
  assert.deepEqual(result, { sent: true });
  assert.equal(calls[0]?.url, "https://collect.playseven.uk/suggest");
  assert.equal(calls[0]?.init.method, "POST");
  // A JSON content type would make the browser send a CORS preflight first.
  assert.equal(calls[0]?.init.headers, undefined);
  assert.equal(typeof calls[0]?.init.body, "string");
  assert.deepEqual(JSON.parse(String(calls[0]?.init.body)), {
    v: 1,
    word: "BONNET",
    puzzle: "2026-12-01",
    name: null,
    email: "sam@example.com",
    message: "A hat.",
    gotcha: "",
  });
});

test("sendWordSuggestion says why it failed so the form can fall back to Formspree", async () => {
  const payload = { word: "BONNET", puzzleDate: "2026-12-01", name: "", email: "", message: "", gotcha: "" };
  for (const status of [400, 429, 502, 503]) {
    assert.deepEqual(
      await sendWordSuggestion("https://c.test/suggest", payload, async () => new Response(null, { status })),
      { sent: false, reason: `HTTP ${status}` },
    );
  }
  const failWith = (error: unknown) => sendWordSuggestion("https://c.test/suggest", payload, async () => {
    throw error;
  });
  assert.deepEqual(await failWith(new TypeError("Load failed")), {
    sent: false,
    reason: "no response (TypeError: Load failed)",
  });
  for (const name of ["TimeoutError", "AbortError"]) {
    assert.deepEqual(await failWith(new DOMException("Stopped.", name)), { sent: false, reason: "timed out" });
  }
  assert.deepEqual(
    await sendWordSuggestion(null, payload, async () => new Response(null, { status: 204 })),
    { sent: false, reason: "not configured" },
  );
});

test("the feedback form tries the collector for word suggestions before Formspree", async () => {
  const page = await readFile(new URL("../app/feedback/page.tsx", import.meta.url), "utf8");
  const collector = page.indexOf("await sendWordSuggestion(");
  const formspree = page.indexOf("await submitToFormspree(");
  assert.ok(collector > 0 && collector < formspree);
  assert.match(page, /draft\.kind === "word" && puzzle && SUGGESTION_ENDPOINT/);
  // The fallback email says why the collector didn't take the suggestion.
  assert.match(page, /collector_problem: collectorProblem/);
});
