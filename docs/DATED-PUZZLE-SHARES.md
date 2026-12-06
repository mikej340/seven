# Dated puzzle shares

Every date in `public/puzzles/manifest.json` has a static share page at
`/daily/YYYY-MM-DD/` and a PNG at `/social/YYYY-MM-DD.png`. They are prepared
with the puzzle release; no server, daily job or daily deployment is needed.

## Prepare a release

After copying the approved puzzle export into `public/puzzles/`:

```sh
npm ci
npx playwright install chromium
npm run cards:generate
npm run test:pages
npm run test:root
```

Commit the intended puzzle changes, new `public/social/*.png` files and the
updated `public/social/manifest.json`. Existing dated images are preserved. Generation
only renders missing dates. If an existing card's puzzle inputs or image bytes
have changed, it stops rather than replacing the published snapshot.

After committing, prepare Markdown for the release PR description:

```sh
npm run --silent cards:preview -- --date YYYY-MM-DD
```

Choose at least one newly generated card from the release. Without `--date`,
the command selects the final date in the card manifest. Paste its output into
the PR description and push the commit: the embedded image uses the exact
commit SHA so it can be reviewed before the site is deployed. The command
refuses an image that has not been committed. Check at least one card manually
before merging; leave its checkbox unchecked until the editor has done so.
A new release does not require an A–Z run or a visual review of every card.

## Rendering and data

- `app/daily/[date]/page.tsx` reads the exported schedule and card manifest at
  build time. `generateStaticParams` creates the dated routes; titles,
  descriptions, alt text and image dimensions come from the same inputs.
  A missing card blocks the build with the generation command to run.
- `scripts/generate-social-cards.tsx` renders a fixed 1200 × 630 HTML card to
  PNG using the pinned Playwright Chromium release. The frame supplies the date,
  warm ivory background, a rule and “Try this puzzle at playseven.uk” footer
  with the domain in plum.
- Cards are rendered in the season active at generation time
  (`CURRENT_SEASON` in `lib/season.ts`), using the same colour variables as the
  game (`app/theme.css`). Each new manifest entry records its `season`, which
  selects the alt text (“six green leaves”, “six autumn leaves” or “six winter
  leaves”). Entries
  made before seasons have no `season` field and are described as green.
  Changing season does not alter existing cards; regenerate them only
  deliberately, by removing their PNGs and manifest entries first.
- The renderer uses the actual `LetterWheel` React component and
  `app/_game/letter-wheel.css`, also imported by the game. `puzzleWheelLetters`
  supplies the same initial ordering in both places. Interactive shuffling
  affects only the game. Card geometry is fixed instead of viewport-dependent.
- The font is bundled Lato Bold, licensed under the SIL Open Font License in
  `scripts/assets/OFL-Lato.txt`. Its source is the Google Fonts repository:
  <https://github.com/google/fonts/tree/main/ofl/lato>. No remote assets or AI
  generation are involved in rendering. The card manifest records a SHA-256 of
  each PNG and the template inputs used to render it.
- All 93 cards were regenerated for the change from “Try today’s puzzle” to
  “Try this puzzle”, so the invitation remains accurate when an old post is
  shared. All current cards are 1200 × 630. Routine generation continues to
  preserve existing cards.

The dated client calls `usePuzzleGame(date)`. Its date takes precedence over
query parameters, stays pinned across midnight, and shares progress with
`/?date=YYYY-MM-DD` on the same origin. All historic puzzles show a compact
“3 November 2026 · Play today’s puzzle →” line in the score panel’s date,
whether opened through a dated share page or the `?date=` archive URL. After
completion, this line appears beneath the heading. Current puzzles retain
their normal date without the extra link. The existing client-side release selection remains in place.
Prepublished future pages and card files are publicly accessible, as with the
exported schedule. The homepage retains its generic social card, and invitation
and score-sharing behaviour are unchanged.

## Verification

`tests/daily-puzzle-export.test.mjs` checks the complete exported schedule:
page metadata, canonical and asset URLs, card inputs, PNG dimensions and hashes.
Run both deployment tests because `/seven` and the root domain use different
asset paths. Unit tests cover preserving snapshots, repeated generation and
preview Markdown. Deployment builds consume committed cards and do not launch
Chromium.

The optional commissioning check exercises A–Z in all seven positions:

```sh
npm run cards:check-alphabet
```

It writes 26 example PNGs and a geometry report to the ignored
`output/card-alphabet/` directory and checks 182 glyph placements. It is not
part of the weekly release or normal test suite. Repeat it if the wheel or font
changes. The initial implementation passed this check; regular releases use the
manual PR preview check described above.

## Answer pages

Every dated puzzle also has `/daily/YYYY-MM-DD/answers/`, which opens the game
with the words panel open: the puzzle's totals, a reveal
control, and a Play button that closes the panel into that puzzle (the URL
changes to the game page). Words the player found on this device are marked.

- Dates whose UTC day had ended at build time have every answer written into
  the static HTML, folded away until revealed, and are listed in the sitemap.
- Later dates are built without answers and with `noindex`. In the browser
  they show “Answers for … will be available from …” until the UTC date has
  passed, after which the game loads the answers from the puzzle data. The next
  weekly release writes their answers into the HTML and lists them.
- The answers page and the game's words panel are one panel. Once a puzzle's
  answers can be revealed, the address is the
  answers URL for as long as it is open; closing it returns to the game. The
  control that opens it is a real link to the answers page, which is how
  search engines reach answer pages from game pages. With nothing found yet,
  the panel's close button reads “Play”. Today's puzzle has
  no reveal and no address change. The panel's heading is the puzzle's seven
  letters, centre letter highlighted, and it shows the word and pangram totals, as progress once words have been found.
- `answers-page-opened` and `answers-page-play` analytics events measure
  whether answer pages lead to play.
