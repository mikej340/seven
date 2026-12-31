import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import test from "node:test";

const html = await readFile(new URL("../out/index.html", import.meta.url), "utf8");
const archiveHtml = await readFile(
  new URL("../out/puzzles/index.html", import.meta.url),
  "utf8",
);
const feedbackHtml = await readFile(
  new URL("../out/feedback/index.html", import.meta.url),
  "utf8",
);
const howToPlayHtml = await readFile(
  new URL("../out/how-to-play/index.html", import.meta.url),
  "utf8",
);

const readJavaScript = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const contents = await Promise.all(entries.map(async (entry) => {
    const url = new URL(entry.name, directory);
    if (entry.isDirectory()) return readJavaScript(new URL(`${entry.name}/`, directory));
    return entry.name.endsWith(".js") ? readFile(url, "utf8") : "";
  }));
  return contents.join("\n");
};

const clientJavaScript = await readJavaScript(
  new URL("../out/_next/static/", import.meta.url),
);

const pageTitle = "Seven – A Free Spelling Bee Alternative (British-English)";
// Escaped for use inside the RegExp assertions below.
const pageTitlePattern = pageTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pageDescription =
  "Love the NYT Spelling Bee? Try Seven, a free daily British-English word game. Find words, discover pangrams and climb the ranks at your own pace.";
const socialDescription =
  "Play Seven, a free daily British-English word game. Find words, discover pangrams and climb the ranks at your own pace.";

test("exports the game landing page", () => {
  assert.match(html, new RegExp(`<title>${pageTitlePattern}<\\/title>`));
  assert.ok(
    html.includes(`<meta name="description" content="${pageDescription}"`),
  );
  assert.match(
    html,
    /<section[^>]*class="portrait-only-guard"[^>]*data-nosnippet="true"/,
  );
  assert.match(html, /Please rotate your device/);
});

test("loads no third-party analytics", () => {
  assert.doesNotMatch(html, /umami/i);
  // Every script comes from the site itself.
  assert.doesNotMatch(html, /<script[^>]*\ssrc="(?:https?:)?\/\//);
});

test("includes the friend invitation action", () => {
  assert.match(archiveHtml, />Invite a friend</);
  assert.match(feedbackHtml, />Invite a friend</);
  assert.match(clientJavaScript, /https:\/\/playseven\.uk\//);
});

test("includes canonical and social preview metadata", async () => {
  const siteUrl = "https://mikej340.github.io/seven/";
  const canonicalUrl = "https://playseven.uk/";
  const imageUrl = `${siteUrl}social-card.png`;
  assert.match(html, new RegExp(`<link rel="canonical" href="${canonicalUrl}"`));
  assert.match(html, new RegExp(`<meta property="og:url" content="${siteUrl}"`));
  assert.match(html, new RegExp(`<meta property="og:title" content="${pageTitlePattern}"`));
  assert.match(html, new RegExp(`<meta property="og:description" content="${socialDescription}"`));
  assert.match(html, new RegExp(`<meta property="og:image" content="${imageUrl}"`));
  assert.match(html, /<meta property="og:image:width" content="1200"/);
  assert.match(html, /<meta property="og:image:height" content="630"/);
  assert.match(html, /<meta name="twitter:card" content="summary_large_image"/);
  assert.match(html, new RegExp(`<meta name="twitter:title" content="${pageTitlePattern}"`));
  assert.match(html, new RegExp(`<meta name="twitter:description" content="${socialDescription}"`));
  assert.match(html, new RegExp(`<meta name="twitter:image" content="${imageUrl}"`));

  const cardPath = new URL("../out/social-card.png", import.meta.url);
  assert.ok((await stat(cardPath)).size > 0);
  const card = await readFile(cardPath);
  assert.equal(card.readUInt32BE(16), 1200);
  assert.equal(card.readUInt32BE(20), 630);
});

test("exports distinct canonical URLs for the archive and feedback", () => {
  for (const [page, path] of [[archiveHtml, "puzzles/"], [feedbackHtml, "feedback/"]]) {
    const canonicalLinks = [...page.matchAll(/<link rel="canonical" href="([^"]+)"/g)]
      .map((match) => match[1]);
    assert.deepEqual(canonicalLinks, [`https://playseven.uk/${path}`]);
  }
});

test("uses repository-relative GitHub Pages asset paths", () => {
  assert.match(html, /(?:href|src)="\/seven\/_next\//);
  assert.match(html, /href="\/seven\/icons\/icon-32\.png"/);
  assert.match(html, /href="\/seven\/icons\/apple-touch-icon\.png"/);
  assert.doesNotMatch(html, /(?:href|src)="\/_next\//);
});

test("exports the archive route and daily puzzle data", async () => {
  assert.match(archiveHtml, /<title>All Puzzles – Seven Daily Word Puzzle Archive<\/title>/);
  assert.match(feedbackHtml, /<title>Feedback – Seven<\/title>/);
  const manifest = JSON.parse(
    await readFile(new URL("../out/puzzles/manifest.json", import.meta.url), "utf8"),
  );
  const sourceManifest = JSON.parse(
    await readFile(new URL("../public/puzzles/manifest.json", import.meta.url), "utf8"),
  );
  const august = JSON.parse(
    await readFile(new URL("../out/puzzles/2026-08.json", import.meta.url), "utf8"),
  );
  assert.deepEqual(
    manifest.entries.map((entry) => entry.date),
    sourceManifest.entries.map((entry) => entry.date),
  );
  assert.equal(august.puzzles[0].answers.length, 42);
  assert.equal(august.puzzles[1].answers.length, 35);
});

test("exports the feedback route and base-path-safe navigation", () => {
  assert.match(feedbackHtml, /Feedback/);
  assert.match(feedbackHtml, /href="\/seven\/feedback\/"/);
  assert.match(archiveHtml, /href="\/seven\/feedback\/"/);
});

test("exports a static how-to-play guide with repository-safe links and metadata", () => {
  const guideUrl = "https://mikej340.github.io/seven/how-to-play/";
  assert.match(howToPlayHtml, /<h1>How to play<\/h1>/);
  assert.match(howToPlayHtml, /<h2 id="which-words-title">Which words count<\/h2>/);
  assert.match(howToPlayHtml, /proper nouns aren(?:’|'|&#x27;)t accepted/);
  assert.match(howToPlayHtml, /words which normally use a hyphen/);
  assert.match(howToPlayHtml, /A four-letter word earns one point/);
  assert.match(howToPlayHtml, /Find every word/);
  assert.match(howToPlayHtml, /and at\s+least one pangram to find/);
  assert.match(howToPlayHtml, /On a computer, you can type the letters too: press <strong>Enter<\/strong>/);
  assert.match(howToPlayHtml, /href="\/seven\/"/);
  assert.match(howToPlayHtml, /href="\/seven\/puzzles\/"/);
  assert.match(howToPlayHtml, /href="\/seven\/feedback\/"/);
  assert.match(howToPlayHtml, /<link rel="canonical" href="https:\/\/playseven\.uk\/how-to-play\/"/);
  assert.ok(howToPlayHtml.includes(`<meta property="og:url" content="${guideUrl}"`));
  assert.ok(howToPlayHtml.includes(`<meta name="twitter:description" content="Learn how to play Seven`));
  assert.match(html, /href="\/seven\/how-to-play\/"/);
});

test("exports standalone web-app metadata", async () => {
  assert.match(html, /content="width=device-width, initial-scale=1"/);
  assert.doesNotMatch(html, /viewport-fit=cover/);
  assert.match(html, /href="\/seven\/manifest\.webmanifest"/);

  const manifest = JSON.parse(
    await readFile(new URL("../out/manifest.webmanifest", import.meta.url), "utf8"),
  );
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.orientation, "portrait");
  assert.equal(manifest.start_url, "/seven/");
  assert.equal(manifest.scope, "/seven/");
  assert.deepEqual(
    manifest.icons.map(({ sizes, purpose }) => ({ sizes, purpose })),
    [
      { sizes: "192x192", purpose: "any" },
      { sizes: "512x512", purpose: "any" },
      { sizes: "512x512", purpose: "maskable" },
    ],
  );
});

test("exports a sitemap of canonical URLs and a robots file pointing to it", async () => {
  const sitemap = await readFile(new URL("../out/sitemap.xml", import.meta.url), "utf8");
  const robots = await readFile(new URL("../out/robots.txt", import.meta.url), "utf8");
  const puzzles = JSON.parse(await readFile(new URL("../public/puzzles/manifest.json", import.meta.url), "utf8"));
  const today = new Date().toISOString().slice(0, 10);
  for (const path of ["", "how-to-play/", "puzzles/", "feedback/"]) {
    assert.ok(sitemap.includes(`<loc>https://playseven.uk/${path}</loc>`), path);
  }
  assert.ok(!sitemap.includes("github.io"), "sitemap lists canonical URLs only");
  for (const { date } of puzzles.entries) {
    const listed = sitemap.includes(`<loc>https://playseven.uk/daily/${date}/</loc>`);
    assert.equal(listed, date <= today, `${date} listed only once it is not in the future`);
  }
  assert.match(robots, /Sitemap: https:\/\/playseven\.uk\/sitemap\.xml/);
});

test("describes the game with structured data and a Spelling Bee alternative section", () => {
  const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
  assert.ok(json, "homepage has JSON-LD");
  const data = JSON.parse(json);
  const game = data["@graph"].find((item) => item["@type"] === "WebApplication");
  assert.equal(game.url, "https://playseven.uk/");
  assert.equal(game.inLanguage, "en-GB");
  assert.equal(game.isAccessibleForFree, true);
  assert.match(howToPlayHtml, /A free Spelling Bee alternative/);
  assert.match(howToPlayHtml, /not affiliated with The New York Times/);
});

test("exports an answers page per puzzle: words in the HTML once the day is over, otherwise unindexed", async () => {
  const puzzles = JSON.parse(await readFile(new URL("../public/puzzles/manifest.json", import.meta.url), "utf8"));
  const sitemap = await readFile(new URL("../out/sitemap.xml", import.meta.url), "utf8");
  const today = new Date().toISOString().slice(0, 10);
  const months = new Map();
  for (const entry of puzzles.entries) {
    if (!months.has(entry.month)) {
      months.set(entry.month, JSON.parse(await readFile(new URL(`../public/puzzles/${entry.month}.json`, import.meta.url), "utf8")));
    }
    const puzzle = months.get(entry.month).puzzles.find((candidate) => candidate.id === entry.id);
    const page = await readFile(new URL(`../out/daily/${entry.date}/answers/index.html`, import.meta.url), "utf8");
    const released = entry.date < today;
    assert.ok(page.includes(`<link rel="canonical" href="https://playseven.uk/daily/${entry.date}/answers/"/>`), entry.date);
    assert.match(page, /<title>Seven Answers – /, entry.date);
    assert.equal(page.includes('<meta name="robots" content="noindex, follow"/>'), !released, entry.date);
    assert.equal(sitemap.includes(`<loc>https://playseven.uk/daily/${entry.date}/answers/</loc>`), released, entry.date);
    for (const word of puzzle.answers) {
      // Rendered words are uppercase inside list items, e.g. ><span>WORD</span>.
      assert.equal(page.includes(`<span>${word.toUpperCase()}</span>`), released, `${entry.date} ${word}`);
    }
  }
});

test("the how-to-play guide explains adding Seven to the Home Screen", () => {
  assert.match(howToPlayHtml, /<section[^>]*id="home-screen"[^>]*aria-labelledby="home-screen-title"/);
  assert.match(howToPlayHtml, /<h2 id="home-screen-title">Add Seven to your Home Screen<\/h2>/);
  // "Features" links to the section from where it mentions saved progress.
  assert.match(howToPlayHtml, /<a href="#home-screen">Add Seven to your Home Screen<\/a> to play full\s+screen and keep your progress safer\./);
  // iPhone and iPad: the Share route, including where iOS 26 moved Share.
  assert.match(howToPlayHtml, /<h3>iPhone and iPad<\/h3>/);
  assert.match(howToPlayHtml, /On iOS 26, tap <strong>⋯<\/strong>/);
  assert.match(howToPlayHtml, /<strong>Add to Home Screen<\/strong>/);
  assert.match(howToPlayHtml, /<strong>Open as Web App<\/strong>/);
  // Progress does not move from Safari to the Home Screen version.
  assert.match(howToPlayHtml, /started in Safari won.{1,8}t appear there/);
  assert.match(howToPlayHtml, /<h3>Android<\/h3>/);
  assert.match(howToPlayHtml, /<strong>Install app<\/strong>/);
  assert.match(howToPlayHtml, /Your progress comes with you\./);
  // Steps name the canonical address, even on the github.io copy, so progress stays in one place.
  assert.match(howToPlayHtml, /Go to <strong>playseven\.uk<\/strong> in Safari\./);
  assert.match(howToPlayHtml, /Go to <strong>playseven\.uk<\/strong> in Chrome\./);
  assert.match(howToPlayHtml, /go\s+to (<!-- -->)?playseven\.uk(<!-- -->)? in Safari or Chrome first/);
});

test("exports a privacy page linked from the menu and the feedback form", async () => {
  const privacyHtml = await readFile(new URL("../out/privacy/index.html", import.meta.url), "utf8");
  assert.match(privacyHtml, /<title>Privacy – Seven<\/title>/);
  assert.match(privacyHtml, /<link rel="canonical" href="https:\/\/playseven\.uk\/privacy\/"/);
  assert.match(privacyHtml, /<h1>Privacy<\/h1>/);
  assert.match(privacyHtml, /no accounts, no adverts and no cookies/);
  // What is recorded, and what isn't.
  assert.match(privacyHtml, /your IP address isn.{1,8}t stored/);
  assert.match(privacyHtml, /but not the words\s+themselves/);
  assert.match(privacyHtml, /playing in a browser or from your Home Screen/);
  assert.match(privacyHtml, /keeps only the word, the puzzle and the time\s+it was sent/);
  for (const service of ["GitHub Pages", "Cloudflare", "Formspree"]) {
    assert.ok(privacyHtml.includes(`>${service}</a>`), service);
  }
  assert.doesNotMatch(privacyHtml, /umami/i);
  assert.match(privacyHtml, /href="https:\/\/ico\.org\.uk\/make-a-complaint\/"/);
  // Questions about personal data go to a dedicated address, given twice.
  assert.equal(privacyHtml.match(/<a href="mailto:privacy@playseven\.uk">privacy@playseven\.uk<\/a>/g)?.length, 2);
  assert.match(privacyHtml, /aria-current="page"><span>Privacy<\/span>/);
  // Every page's menu links to it.
  for (const page of [html, archiveHtml, feedbackHtml, howToPlayHtml]) {
    assert.match(page, /href="\/seven\/privacy\/"><span>Privacy<\/span>/);
  }
});
