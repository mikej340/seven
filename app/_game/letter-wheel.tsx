import type { CSSProperties } from "react";
import { keepFocusOnClick } from "@/lib/keyboard";

const outerSlots = [
  { position: "top", tone: "petal-1", rotation: "4deg" },
  { position: "upper-left", tone: "petal-2", rotation: "-42deg" },
  { position: "upper-right", tone: "petal-3", rotation: "44deg" },
  { position: "lower-left", tone: "petal-4", rotation: "-126deg" },
  { position: "lower-right", tone: "petal-5", rotation: "128deg" },
  { position: "bottom", tone: "petal-6", rotation: "176deg" },
] as const;

type LetterWheelProps = {
  outerLetters: readonly string[];
  centreLetter: string;
  onAddLetter: (letter: string) => void;
};

export function LetterWheel({ outerLetters, centreLetter, onAddLetter }: LetterWheelProps) {
  return (
    <div className="letter-wheel-stage">
      <div className="letter-wheel" aria-label="Letter wheel">
        <div className="letter-wheel-halo" aria-hidden="true" />

        {outerSlots.map(({ position, tone, rotation }, index) => {
          const letter = outerLetters[index];
          return (
            <button
              className={`letter-button ${position}`}
              style={{ "--leaf-rotation": rotation } as CSSProperties}
              type="button"
              aria-label={`Add ${letter}`}
              onMouseDown={keepFocusOnClick}
              onClick={() => onAddLetter(letter ?? "")}
              key={position}
            >
              <span className={`leaf-surface ${tone}`} aria-hidden="true">
                <span className="leaf-vein" />
              </span>
              <span className="letter" aria-hidden="true">{letter}</span>
            </button>
          );
        })}

        <button
          className="letter-button centre required"
          style={{ "--leaf-rotation": "0deg" } as CSSProperties}
          type="button"
          aria-label={`Add ${centreLetter}, required letter`}
          onMouseDown={keepFocusOnClick}
          onClick={() => onAddLetter(centreLetter)}
        >
          <span className="leaf-surface seed" aria-hidden="true" />
          <span className="letter" aria-hidden="true">{centreLetter}</span>
        </button>
      </div>
    </div>
  );
}
