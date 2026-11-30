import type { Metadata } from "next";
import { CANONICAL_SITE_URL, canonicalUrl, siteAssetUrl } from "@/lib/site";
import { PUZZLE_BASE_PATH } from "@/lib/puzzles";
import NavigationMenu from "../navigation-menu";
import styles from "./how-to-play.module.css";

const title = "How to play Seven – rules, scoring and ranks";
const description =
  "The rules, scoring and ranks for Seven, a free daily word puzzle like Spelling Bee with a British-English word list.";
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
          <h2 id="welcome-title">A new puzzle every day</h2>
          <p>
            I built Seven for a friend who wanted a British-English version of
            Spelling Bee. Make as many words as you can from the seven letters
            and see how high a rank you can reach.
          </p>
          <a className={styles.primaryLink} href={`${PUZZLE_BASE_PATH}/`}>
            Play today&apos;s puzzle
          </a>
        </section>

        <section className={styles.section} aria-labelledby="alternative-title">
          <h2 id="alternative-title">If you play Spelling Bee</h2>
          <p>
            Seven will feel familiar: seven letters, a centre letter every word
            must use, and at least one pangram to hunt for. The difference is the
            word list, which is British, so colour and centre count but color and
            center don&apos;t. Every puzzle is free, including all the old ones,
            and there&apos;s nothing to sign up for.
          </p>
          <p className={styles.note}>Seven is not affiliated with The New York Times.</p>
        </section>

        <section className={styles.section} aria-labelledby="words-title">
          <h2 id="words-title">The rules</h2>
          <ul>
            <li>Use only the seven letters shown. You can reuse a letter.</li>
            <li>Every word must have at least four letters and include the centre letter.</li>
            <li>Hyphenated words and proper nouns are not accepted.</li>
          </ul>
          <p>
            I look after the word list myself, so you&apos;ll probably disagree
            with me now and then. If you think a word&apos;s missing,{" "}
            <a href={`${PUZZLE_BASE_PATH}/feedback/`}>suggest it through Feedback</a>.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="points-title">
          <h2 id="points-title">Scoring</h2>
          <p>
            A four-letter word earns one point. Words of five letters or more
            earn one point per letter. A <strong>pangram</strong> uses all seven
            letters at least once and earns seven bonus points.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="ranks-title">
          <h2 id="ranks-title">Ranks</h2>
          <p>
            Your rank goes up as you collect more of the puzzle&apos;s points.
            Genius is 70% of the total. Find every word to become Queen Bee.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="play-title">
          <h2 id="play-title">Handy to know</h2>
          <p>
            Shuffle the letters if you&apos;re stuck, check which words you&apos;ve
            found, and share your score when you&apos;re done. Your progress is saved in this browser,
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
