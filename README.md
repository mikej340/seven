# Seven Word Puzzle

The web-game prototype for a British-English seven-letter word puzzle. **Seven**
is a neutral working name; the final brand and visual themes are still to be
decided.

Puzzle dictionary generation and candidate curation live in the separate
[Spelling-Bee](https://github.com/mikej340/Spelling-Bee) repository.

## Current state

- React and TypeScript interface built with Next.js
- static, UTC-dated puzzle schedule with a two-day initial archive
- dedicated all-puzzles page with progress and rank previews
- client-side scoring, ranks, pangram detection and completion summary
- versioned, validated per-puzzle device-local progress with legacy migration
- aggregate score snapshots of earlier saved puzzles when returning to play today

The app fetches `public/puzzles/manifest.json` first, then the relevant monthly
shard (for example `public/puzzles/2026-08.json`). The root URL selects today in
UTC, while `/?date=YYYY-MM-DD` opens a released historic puzzle. Returning to a
foregrounded root page after midnight refreshes the selected puzzle; no service
worker or server is required.

`public/puzzles/reviewed-words.json`, also exported by the generator, lists
player-suggested words the editor has reviewed with their current outcome. A
word accepted after a puzzle was set still scores nothing there, but the game
explains it straight away in a "Good find!" popup. Every other unknown word
shows the same "Not accepted", so the game never implies that it recognises
American English or proper nouns in general. Words nobody has reviewed offer
"Suggest this word"; reviewed words that were turned down offer "Why not?",
which opens a popup with the editor's reason. The feedback form gives the same
reason for any reviewed word instead of sending it again. The file is
optional: if it is missing, every unknown word keeps the usual message and
suggestion link.

Every scheduled puzzle has a dated share URL such as `/daily/2026-11-03/`
and its own botanical social card. Cards are generated with the puzzle release
using the game's actual letter wheel; each release PR includes a card preview
for a manual check before merging. Existing dated cards are preserved. See
[Dated puzzle shares](docs/DATED-PUZZLE-SHARES.md) for the release commands and
one-off alphabet check.

Score snapshot timing, event properties and measurement limits are documented in
[Score snapshot analytics](docs/SCORE-SNAPSHOTS.md).

Open product decisions are recorded in [GitHub Issues](https://github.com/mikej340/seven/issues). Original Site import details
are recorded in `SOURCE.md`.

## Development

Requires Node.js 22.13 or newer.

```sh
npm install
npm run dev
npm test
```

The development server listens on all local interfaces and prints both a Mac
URL and a network URL for testing on a phone connected to the same Wi-Fi.

## GitHub Pages

The game can also be built as a static site for the repository Pages URL:

<https://mikej340.github.io/seven/>

```sh
npm run build
npm run test:pages
```

The static files are written to `out/`, with asset URLs based at `/seven`.
`.github/workflows/pages.yml` builds and deploys that directory whenever a
change reaches `main`, or when the workflow is run manually. In the repository
settings, Pages must use **GitHub Actions** as its source.

The same source can be built for the root-domain deployment at
<https://playseven.uk/>:

```sh
npm run build:root
npm run test:root
```

The deployment repositories, safety gate, required secrets, and manual setup
are documented in [Dual GitHub Pages deployment](docs/DUAL-DEPLOYMENT.md).
