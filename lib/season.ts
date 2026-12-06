/**
 * The active colour season. The brand colours (plum, cream centre) stay
 * fixed; this switches the seasonal layer defined in app/theme.css.
 * "default" uses the green palette; other values match a
 * :root[data-season="…"] block in theme.css.
 */
export type Season = "default" | "autumn" | "winter";

export const CURRENT_SEASON: Season = "winter";

/** Browser and home-screen chrome colour; matches each season's --paper. */
const PAPER: Record<Season, string> = {
  default: "#f7f2e7",
  autumn: "#f7f2e7",
  winter: "#eceaf5",
};

export const seasonPaper = (season: Season = CURRENT_SEASON) => PAPER[season];
