import type { Metadata } from "next";
import type { ReactNode } from "react";
import { canonicalUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "All puzzles – Seven",
  description: "Every Seven puzzle so far, free to play. Pick up where you left off, or try one you missed.",
  alternates: { canonical: canonicalUrl("puzzles/") },
};

export default function PuzzlesLayout({ children }: { children: ReactNode }) {
  return children;
}
