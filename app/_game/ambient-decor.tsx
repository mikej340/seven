import { CURRENT_SEASON } from "@/lib/season";

/** Decoration at the page edges, behind the game: leaves, or snowflakes in
 *  winter. Colours are in theme.css. */
export function AmbientDecor() {
  const winter = CURRENT_SEASON === "winter";
  return (["left", "right"] as const).map((side) =>
    winter ? (
      <div className={`ambient-snow ambient-snow-${side}`} aria-hidden="true" key={side}>
        <Snowflake />
        <Snowflake />
        <Snowflake />
      </div>
    ) : (
      <div className={`ambient-leaves ambient-leaves-${side}`} aria-hidden="true" key={side}>
        <i /><i /><i />
      </div>
    ),
  );
}

function Snowflake() {
  // Six arms, each with a pair of branches, drawn with round-capped strokes.
  const arm = "M50 50 L50 8 M50 22 L40 14 M50 22 L60 14 M50 34 L42 28 M50 34 L58 28";
  return (
    <svg viewBox="0 0 100 100" focusable="false">
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path key={angle} d={arm} transform={`rotate(${angle} 50 50)`} />
      ))}
    </svg>
  );
}
