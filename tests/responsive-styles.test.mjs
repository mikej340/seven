import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const stylesheet = (await Promise.all([
  "../app/globals.css", "../app/_game/letter-wheel.css",
].map((path) => readFile(new URL(path, import.meta.url), "utf8")))).join("\n");
const [gameViewSource, scoreCardSource, summarySource, feedbackSource, dialogSource, sharingSource] =
  await Promise.all([
    "game-view.tsx", "score-card.tsx", "game-summary.tsx", "word-feedback.tsx",
    "found-words-dialog.tsx", "use-score-sharing.ts",
  ].map((file) => readFile(new URL(`../app/_game/${file}`, import.meta.url), "utf8")));
const navigationSource = await readFile(
  new URL("../app/navigation-menu.tsx", import.meta.url),
  "utf8",
);
const navigationStyles = await readFile(
  new URL("../app/navigation-menu.module.css", import.meta.url),
  "utf8",
);

test("the normal game shell is a fixed, non-scrolling viewport", () => {
  const pageShell = stylesheet.match(/\.page-shell\s*\{(?<rules>[\s\S]*?)\n\}/)?.groups?.rules;

  assert.ok(pageShell, "expected a .page-shell rule");
  assert.match(pageShell, /height:\s*100dvh;/);
  assert.match(pageShell, /overflow:\s*hidden;/);
  assert.match(pageShell, /overscroll-behavior:\s*none;/);
});

test("opening the found-words dialog locks the game page", () => {
  assert.match(
    stylesheet,
    /\.page-shell\.has-modal\s*\{[\s\S]*?overflow-y:\s*hidden;[\s\S]*?\}/,
  );
});

test("responsive rules never hide the found-words control", () => {
  assert.doesNotMatch(
    stylesheet,
    /\.found-words\s*\{[^}]*display:\s*none;[^}]*\}/,
  );
});

test("found words is separated from the word controls by the game board", () => {
  const foundWordsPosition = gameViewSource.indexOf('<ScoreCard');
  const wheelPosition = gameViewSource.indexOf('<LetterWheel');
  const controlsPosition = gameViewSource.indexOf('className="game-controls"');

  assert.ok(foundWordsPosition > -1);
  assert.ok(foundWordsPosition < wheelPosition);
  assert.ok(wheelPosition < controlsPosition);
  assert.match(scoreCardSource, /className="found-words"/);
  assert.match(
    stylesheet,
    /\.found-words-button\s*\{[\s\S]*?min-height:\s*44px;/,
  );
});

test("the controls use browser chrome space without changing the default comfort zone", () => {
  assert.match(
    stylesheet,
    /\.interaction-area\s*\{[\s\S]*?padding-bottom:\s*clamp\(44px, 7dvh, 58px\);/,
  );
  assert.match(
    stylesheet,
    /@media \(display-mode: browser\) and \(hover: none\) and \(pointer: coarse\)\s*\{[\s\S]*?\.interaction-area\s*\{[\s\S]*?padding-bottom:\s*0;/,
  );
  assert.match(stylesheet, /env\(safe-area-inset-bottom\)/);
});

test("scorecard actions are separated beneath the rank details", () => {
  assert.match(stylesheet, /\.rank-actions\s*\{[\s\S]*?justify-content:\s*space-between;/);
  assert.match(stylesheet, /\.rank-actions\s*\{[\s\S]*?border-top:/);
});

test("score sharing is available during play and after completion", () => {
  assert.match(scoreCardSource, /className="score-share-button"/);
  assert.match(summarySource, /className="score-share-summary"/);
  assert.match(stylesheet, /\.score-share-button\s*\{[\s\S]*?min-height:\s*44px;/);
  assert.match(stylesheet, /\.score-share-summary\s*\{[\s\S]*?min-height:\s*48px;/);
  assert.match(sharingSource, /scoreCardFileName\(puzzle\.date\)/);
});

test("friend invitations keep a fixed label and expose a manual copy fallback", () => {
  assert.match(navigationSource, /<span>Invite a friend<\/span>/);
  assert.match(navigationSource, /inviteStatus === "failed"/);
  assert.match(navigationSource, /aria-label="Invitation address"/);
  assert.match(navigationSource, /ref=\{inviteAddressRef\}/);
  assert.match(navigationSource, /inviteAddressRef\.current\?\.select\(\)/);
  assert.match(navigationSource, /value=\{INVITE_URL\}/);
  assert.match(navigationSource, /copySelectedInvite\(INVITE_URL\)/);
  assert.match(navigationSource, />\s*Copy\s*<\/button>/);
  assert.match(navigationStyles, /\.inviteFallback\s*\{/);
});

test("past puzzles can reveal answers without adding them to found words", () => {
  // Past puzzles open the panel through a link to their answers page.
  assert.match(scoreCardSource, /href=\{answersHref\}/);
  assert.match(scoreCardSource, /disabled=\{foundCount === 0\}/);
  assert.match(dialogSource, /aria-pressed=\{answersRevealed\}/);
  assert.match(dialogSource, /Reveal all words/);
  assert.match(dialogSource, /revealed-word/);
  assert.doesNotMatch(dialogSource, /setFoundWords\(solutionWords\)/);
  assert.match(
    stylesheet,
    /\.found-words-list div\.revealed-word\s*\{[\s\S]*?color:/,
  );
});

test("rejected unknown words offer a puzzle-aware suggestion link", () => {
  assert.match(feedbackSource, /Suggest this word/);
  assert.match(feedbackSource, /type=word&puzzle=\$\{puzzleDate\}&word=/);
  assert.match(feedbackSource, /feedback\.link === "suggest" && feedback\.word/);
});

test("reviewed words that were turned down explain themselves in the game on request", () => {
  assert.match(feedbackSource, /feedback\.link === "why-not" && feedback\.word/);
  assert.match(feedbackSource, /type="button"[\s\S]*?onClick=\{\(\) => onExplainWord\(/);
  assert.match(feedbackSource, /Why not\?/);
  assert.match(gameViewSource, /onExplainWord=\{explainReviewedWord\}/);
  assert.match(stylesheet, /button\.suggest-word-link\s*\{[\s\S]*?text-decoration: underline;/);
});

test("reviewed words get a modal, reduced-motion-safe explanation", async () => {
  const reviewedSource = await readFile(
    new URL("../app/_game/reviewed-word-dialog.tsx", import.meta.url),
    "utf8",
  );
  assert.match(reviewedSource, /role="dialog"/);
  assert.match(reviewedSource, /aria-modal="true"/);
  assert.match(reviewedSource, /event\.key === "Escape"/);
  assert.match(reviewedSource, /Good find!/);
  assert.match(reviewedSource, /Already reviewed/);
  // The game and the feedback form give the same reason.
  assert.match(reviewedSource, /explainReviewedWord\(word, outcome\)/);
  assert.match(gameViewSource, /<ReviewedWordDialog\s+word=\{reviewedWordNotice\.word\}/);
  assert.match(gameViewSource, /const modalOpen = foundWordsOpen \|\| reviewedWordNotice !== null;/);
  assert.match(stylesheet, /\.reviewed-word-dialog\.is-declined h2\s*\{\s*color: var\(--plum\);/);
  assert.match(
    stylesheet,
    /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.reviewed-word-dialog\s*\{\s*animation: none;/,
  );
});

test("the fixed-height word panel always reserves a divided feedback strip", () => {
  const feedbackLineRule = stylesheet.match(
    /\.feedback-line\s*\{(?<rules>[\s\S]*?)\n\}/,
  )?.groups?.rules;

  assert.match(feedbackSource, /className="feedback-line"/);
  assert.match(
    stylesheet,
    /\.word-panel\s*\{[\s\S]*?height:\s*clamp\(86px, 13dvh, 104px\);/,
  );
  assert.match(
    stylesheet,
    /\.word-display\s*\{[\s\S]*?grid-template-rows:\s*minmax\(0, 1fr\) clamp\(30px, 4\.5dvh, 36px\);/,
  );
  assert.ok(feedbackLineRule);
  assert.match(feedbackLineRule, /border-top:\s*1px solid/);
});

test("accepted words get a restrained confirmation bloom", () => {
  assert.match(feedbackSource, /Correct · \+\{feedback\.points\}/);
  assert.match(stylesheet, /@keyframes accepted-word-lift/);
  assert.match(stylesheet, /@keyframes accepted-check-pop/);
  assert.match(
    stylesheet,
    /\.word-panel\.is-accepted \.current-word\s*\{[\s\S]*?animation:\s*accepted-word-lift/,
  );
  assert.match(
    stylesheet,
    /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.feedback\.accepted \.feedback-icon/,
  );
});

test("landscape touch devices show the portrait-only guard", () => {
  assert.match(
    stylesheet,
    /@media \(orientation: landscape\) and \(hover: none\) and \(pointer: coarse\)[\s\S]*?\.portrait-only-guard\s*\{[\s\S]*?display:\s*grid;/,
  );
});

test("the app shell gives the board the remaining space", () => {
  assert.match(
    stylesheet,
    /\.interaction-area\s*\{[\s\S]*?grid-template-rows:\s*auto auto minmax\(0, 1fr\) auto;/,
  );
  assert.match(stylesheet, /\.letter-wheel-stage\s*\{[\s\S]*?container-type:\s*size;/);
  assert.match(stylesheet, /--letter-wheel-size:\s*min\(100cqi, 100cqb, 510px\);/);
  assert.doesNotMatch(stylesheet, /calc\(100dvh\s*-\s*\d+px\)/);
});

test("exceptionally short portrait screens can still scroll", () => {
  assert.match(
    stylesheet,
    /@media \(max-height: 520px\) and \(orientation: portrait\)[\s\S]*?\.page-shell\s*\{[\s\S]*?overflow-y:\s*auto;/,
  );
});

test("the game can be played from a physical keyboard", async () => {
  const wheelSource = await readFile(new URL("../app/_game/letter-wheel.tsx", import.meta.url), "utf8");
  assert.match(gameViewSource, /window\.addEventListener\("keydown", handleKeyDown\)/);
  assert.match(gameViewSource, /window\.removeEventListener\("keydown", handleKeyDown\)/);
  // Keys do nothing behind a popup or after the puzzle is complete.
  assert.match(gameViewSource, /if \(modalOpen \|\| stats\.gameComplete\) return;/);
  assert.match(gameViewSource, /keyboardAction\(readKeyPress\(event\), letters\)/);
  for (const action of ["addLetter(action.letter)", "deleteLetter()", "submitWord()", "shuffleLetters()"]) {
    assert.ok(gameViewSource.includes(action), action);
  }
  // Mouse clicks on game buttons don't take focus, so Enter keeps submitting.
  assert.equal(gameViewSource.match(/onMouseDown=\{keepFocusOnClick\}/g)?.length, 3);
  assert.equal(wheelSource.match(/onMouseDown=\{keepFocusOnClick\}/g)?.length, 2);
});
