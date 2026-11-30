import type { Metadata } from "next";
import { CANONICAL_SITE_URL, canonicalUrl, siteAssetUrl } from "@/lib/site";
import { PUZZLE_BASE_PATH } from "@/lib/puzzles";
import NavigationMenu from "../navigation-menu";
import styles from "./how-to-play.module.css";

const title = "How to Play Seven – Rules, Scoring & Pangrams";
const description =
  "Learn how to play Seven, a free British-English alternative to the Spelling Bee. Discover the rules, scoring, pangrams and ranks, then try today’s puzzle.";
const url = siteAssetUrl("how-to-play/");
// The address players type to reach Seven, e.g. playseven.uk. Installing from
// it, rather than another copy of the site, keeps progress in one place.
const siteAddress = new URL(CANONICAL_SITE_URL).host;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: canonicalUrl("how-to-play/") },
  openGraph: {
    type: "website",
    url,
    siteName: "Seven",
    title,
    description,
    images: [siteAssetUrl("social-card.png")],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [siteAssetUrl("social-card.png")],
  },
};

export default function HowToPlayPage() {
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <NavigationMenu current="how-to-play" />
          <p>Seven</p>
          <h1>How to play</h1>
        </header>

        <section className={styles.intro} aria-labelledby="welcome-title">
          <h2 id="welcome-title">A new word puzzle every day</h2>
          <p>
            Seven is a free daily British-English word game. Make as many words
            as you can from the seven letters, collect points and climb the ranks
            at your own pace.
          </p>
          <a className={styles.primaryLink} href={`${PUZZLE_BASE_PATH}/`}>
            Play today&apos;s puzzle
          </a>
        </section>

        <section className={styles.section} aria-labelledby="alternative-title">
          <h2 id="alternative-title">A free Spelling Bee alternative</h2>
          <p>
            If you enjoy the New York Times Spelling Bee, Seven will feel
            familiar: seven letters, a centre letter every word must use, and at
            least one pangram to hunt for. Seven uses a British-English word list, so
            British spellings count. Every puzzle is free, including all past
            puzzles, and there&apos;s no account to create.
          </p>
          <p className={styles.note}>Seven is not affiliated with The New York Times.</p>
        </section>

        <section className={styles.section} aria-labelledby="words-title">
          <h2 id="words-title">Make words</h2>
          <ul>
            <li>Use only the seven letters shown. You can reuse a letter.</li>
            <li>Every word must have at least four letters and include the centre letter.</li>
            <li>Hyphenated words and proper nouns are not accepted.</li>
          </ul>
          <p>
            Seven uses a British-English word list. If you think a valid word is
            missing, <a href={`${PUZZLE_BASE_PATH}/feedback/`}>suggest it through Feedback</a>.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="points-title">
          <h2 id="points-title">Score points</h2>
          <p>
            A four-letter word earns one point. Words of five letters or more
            earn one point per letter. A <strong>pangram</strong> uses all seven
            letters at least once and earns seven bonus points.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="ranks-title">
          <h2 id="ranks-title">Climb the ranks</h2>
          <p>
            Your rank rises as you earn a larger share of the puzzle&apos;s total
            points. Reach Genius at 70% of the available score. Find every word
            to become Queen Bee.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="play-title">
          <h2 id="play-title">Play your way</h2>
          <p>
            Shuffle the outer letters for a fresh look, review the words you&apos;ve
            found and share your score. Your progress is saved in this browser,
            so you can return later.{" "}
            <a href="#home-screen">Add Seven to your Home Screen</a> to play full
            screen and keep your progress safer.
          </p>
          <p>
            On a computer, you can type the letters too: press <strong>Enter</strong>{" "}
            to submit a word, <strong>Backspace</strong> to delete a letter and the{" "}
            <strong>Space bar</strong> to shuffle.
          </p>
          <p>
            Visit <a href={`${PUZZLE_BASE_PATH}/puzzles/`}>All puzzles</a>{" "}to
            continue a previous day.
          </p>
          <p>
            Once a puzzle&apos;s day is over, you can see its answers: open the
            puzzle, tap <strong>words found</strong> and choose{" "}
            <strong>Reveal all words</strong>.
          </p>
        </section>

        <section className={styles.section} id="home-screen" aria-labelledby="home-screen-title">
          <h2 id="home-screen-title">Add Seven to your Home Screen</h2>
          <p>
            From your Home Screen, Seven opens full screen like an app. It&apos;s
            best to add it early, especially on an iPhone or iPad.
          </p>

          <h3>iPhone and iPad</h3>
          <ol>
            <li>Go to <strong>{siteAddress}</strong> in Safari.</li>
            <li>
              Tap <strong>Share</strong>. On iOS 26, tap <strong>⋯</strong> next
              to the address bar first.
            </li>
            <li>Scroll down and choose <strong>Add to Home Screen</strong>.</li>
            <li>
              Leave <strong>Open as Web App</strong> on if you see it, then
              tap <strong>Add</strong>.
            </li>
          </ol>
          <p>
            The Home Screen version keeps its own progress, so puzzles you&apos;ve
            started in Safari won&apos;t appear there. Your progress is also safer:
            Safari can clear a site&apos;s saved progress if you haven&apos;t
            visited it for about a week.
          </p>

          <h3>Android</h3>
          <ol>
            <li>Go to <strong>{siteAddress}</strong> in Chrome.</li>
            <li>Tap the <strong>⋮</strong> menu.</li>
            <li>
              Choose <strong>Install app</strong> or <strong>Add to Home
              screen</strong>, then follow the prompts.
            </li>
          </ol>
          <p>Your progress comes with you.</p>
          <p className={styles.note}>
            If you opened Seven from another app, such as Reddit, go
            to {siteAddress} in Safari or Chrome first.
          </p>
        </section>

        <footer className={styles.footer}>
          <a className={styles.primaryLink} href={`${PUZZLE_BASE_PATH}/`}>
            Play today&apos;s puzzle
          </a>
          <a className={styles.secondaryLink} href={`${PUZZLE_BASE_PATH}/puzzles/`}>
            Browse all puzzles
          </a>
        </footer>
      </div>
    </main>
  );
}
