import type { Metadata } from "next";
import { canonicalUrl, siteAssetUrl } from "@/lib/site";
import { PUZZLE_BASE_PATH } from "@/lib/puzzles";
import NavigationMenu from "../navigation-menu";
// The privacy page shares How to play's card layout.
import styles from "../how-to-play/how-to-play.module.css";

const title = "Privacy – Seven";
const description =
  "What Seven, the free daily British-English word puzzle, records and why: no accounts, no adverts and no cookies.";
const url = siteAssetUrl("privacy/");

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: canonicalUrl("privacy/") },
  openGraph: {
    type: "website",
    url,
    siteName: "Seven",
    title,
    description,
    images: [siteAssetUrl("social-card.png")],
  },
};

const PRIVACY_EMAIL = "privacy@playseven.uk";
const privacyEmailLink = <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>;

export default function PrivacyPage() {
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <NavigationMenu current="privacy" />
          <p>Seven</p>
          <h1>Privacy</h1>
        </header>

        <section className={styles.intro} aria-labelledby="summary-title">
          <h2 id="summary-title">The short version</h2>
          <p>
            Seven has no accounts, no adverts and no cookies. Your progress stays
            in your browser. Seven counts visits and plays to see how the puzzles
            are doing, without storing your IP address. If you send feedback,
            it&apos;s used only to read and reply to it.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="who-title">
          <h2 id="who-title">Who runs Seven</h2>
          <p>
            I make Seven on my own in the UK, and I&apos;m responsible for how this
            information is used. To ask about your information, email{" "}
            {privacyEmailLink}.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="progress-title">
          <h2 id="progress-title">Your progress</h2>
          <p>
            The words you find and your scores are saved in this browser&apos;s
            storage on your device. They aren&apos;t sent anywhere, and nobody
            else can see them. Clearing this site&apos;s data in your browser
            deletes them.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="counting-title">
          <h2 id="counting-title">Counting visits and plays</h2>
          <p>To see how many people play and how hard each puzzle is, Seven records:</p>
          <ul>
            <li>the pages you open, and the website or app that sent you there</li>
            <li>
              game milestones: starting a puzzle, reaching a rank, finding a
              pangram, completing a puzzle, sharing a score or invitation, and
              opening a past puzzle&apos;s answers
            </li>
            <li>
              a daily summary of each puzzle you&apos;ve played: your score, rank
              and how many words and pangrams you&apos;ve found, but not the words
              themselves
            </li>
            <li>
              your country and region, browser language, type of device, browser
              and operating system, screen and window size, and whether you&apos;re
              playing in a browser or from your Home Screen
            </li>
          </ul>
          <p>
            No cookies are set and your IP address isn&apos;t stored. To tell
            visitors apart, Seven keeps a scrambled code made from your IP
            address, browser details and a random value that&apos;s replaced
            every month. The code can&apos;t be turned back into your IP address,
            and visits can&apos;t be linked from one month to the next.
          </p>
          <p>
            These records are kept to compare puzzles over time. Seven&apos;s own
            analytics run on Cloudflare, and Umami, a cookie-free analytics
            service, records similar information.
          </p>
          <p>
            If you block analytics with a browser setting or extension, the game
            works just the same.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="feedback-title">
          <h2 id="feedback-title">Feedback and word suggestions</h2>
          <p>
            General feedback is sent, with your name and email address if you
            give them, to Formspree, which emails it to me.
          </p>
          <p>
            Word suggestions go to Seven&apos;s own service on Cloudflare. It
            checks the word fits the puzzle, emails everything you entered to me
            through Cloudflare, and keeps only the word, the puzzle and the time
            it was sent. If that service isn&apos;t working, the suggestion is
            sent through Formspree instead.
          </p>
          <p>
            I use your email address only to reply to you. Messages stay in my
            email; ask and I&apos;ll delete yours.
          </p>
          <p>
            A word you suggest may be added to the word list, or shown in the game
            with the reason it wasn&apos;t, but never with your name.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="services-title">
          <h2 id="services-title">Services Seven uses</h2>
          <ul>
            <li>
              <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub Pages</a>{" "}
              hosts the game. Like any web host, it handles your IP address to
              deliver pages.
            </li>
            <li>
              <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a>{" "}
              runs Seven&apos;s analytics, and stores and emails word
              suggestions.
            </li>
            <li>
              <a href="https://umami.is/privacy">Umami</a> provides further
              cookie-free analytics.
            </li>
            <li>
              <a href="https://formspree.io/legal/privacy-policy/">Formspree</a>{" "}
              delivers feedback by email.
            </li>
          </ul>
          <p>
            Some of these companies are based in the United States, so your
            information may be processed there.
          </p>
        </section>

        <section className={styles.section} aria-labelledby="rights-title">
          <h2 id="rights-title">Why, and your rights</h2>
          <p>
            I use this information because I have a legitimate interest in
            running the game, improving the puzzles and answering feedback.
          </p>
          <p>
            You can ask what information I hold about you, or ask for it to be
            corrected or deleted, by emailing {privacyEmailLink}. If you&apos;re
            unhappy with how your information is handled, you can{" "}
            <a href="https://ico.org.uk/make-a-complaint/">complain to the Information Commissioner&apos;s Office</a>.
          </p>
          <p className={styles.note}>Last updated 26 December 2026.</p>
        </section>

        <footer className={styles.footer}>
          <a className={styles.primaryLink} href={`${PUZZLE_BASE_PATH}/`}>
            Play today&apos;s puzzle
          </a>
          <a className={styles.secondaryLink} href={`${PUZZLE_BASE_PATH}/how-to-play/`}>
            How to play
          </a>
        </footer>
      </div>
    </main>
  );
}
