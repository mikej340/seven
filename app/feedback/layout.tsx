import type { Metadata } from "next";
import type { ReactNode } from "react";
import { canonicalUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Feedback – Seven",
  description: "Suggest a missing word, report a problem or tell me what you think of Seven, the daily British-English word puzzle.",
  alternates: { canonical: canonicalUrl("feedback/") },
};

export default function FeedbackLayout({ children }: { children: ReactNode }) {
  return children;
}
