/* Helpers with no file access, so they are safe to use in the browser too. */

export type Evidence = "strong" | "moderate" | "limited" | "mixed" | "insufficient";

export const evidenceOrder: Evidence[] = ["strong", "moderate", "limited", "mixed", "insufficient"];

export const evidenceLabel: Record<
  Evidence,
  {
    label: string;
    short: string;
    /** What the rating tells a reader, in one line */
    hint: string;
    /** When we give this rating. The writer, the checker and the methodology page all use this text. */
    criteria: string;
    className: string;
  }
> = {
  strong: {
    label: "Strong evidence",
    short: "Strong",
    hint: "Well-run studies agree and the result is unlikely to change much.",
    criteria:
      "Several well-run randomised trials, or a systematic review of them, that agree with each other, include enough people for a precise answer, have a low risk of bias and measure an outcome that matters directly to people.",
    className: "ev-strong",
  },
  moderate: {
    label: "Moderate evidence",
    short: "Moderate",
    hint: "Good evidence with real limits. New studies could shift the picture.",
    criteria:
      "Good evidence with a clear limit. For example a meta-analysis of small or varied trials, one large well-run trial that has not been repeated, or large observational studies that agree. The direction is probably right, but the size of the effect may change.",
    className: "ev-moderate",
  },
  limited: {
    label: "Limited evidence",
    short: "Limited",
    hint: "A small or single study, or indirect evidence. Interesting, not settled.",
    criteria:
      "A small, short or single study, a narrow group of people, an indirect outcome such as a lab marker instead of a health outcome, or observational data on its own. Worth knowing about, not settled.",
    className: "ev-limited",
  },
  mixed: {
    label: "Mixed evidence",
    short: "Mixed",
    hint: "Good studies disagree, or a larger trial did not confirm earlier findings.",
    criteria:
      "Good studies point in different directions, results vary widely from study to study, or a larger and better trial did not confirm what earlier studies suggested.",
    className: "ev-mixed",
  },
  insufficient: {
    label: "Insufficient evidence",
    short: "Insufficient",
    hint: "Too little reliable research to say either way.",
    criteria:
      "Too few studies, or studies too weak or flawed, to say either way. We rarely publish these, and only when knowing that the evidence is missing is useful in itself.",
    className: "ev-insufficient",
  },
};

/** What a rating is weighed on. Study design is one of nine, never the only one. */
export const ratingFactors: { name: string; question: string }[] = [
  { name: "Study design", question: "Was it a randomised trial, a review of trials, or an observational study?" },
  { name: "Quality and risk of bias", question: "Could the way the study was run have tilted the result?" },
  { name: "Sample size", question: "Were there enough people, or enough studies, to trust the number?" },
  { name: "Consistency", question: "Do the studies, or the different measures within one study, agree?" },
  { name: "Directness", question: "Did it measure the thing people care about, or a stand-in for it?" },
  { name: "Precision", question: "How wide is the range the true effect could lie in?" },
  { name: "Replication", question: "Has anyone else found the same thing?" },
  { name: "Applicability", question: "Were the people studied like the people likely to read this?" },
  { name: "Wider evidence", question: "Does it fit with what earlier research found?" },
];

/** Older summaries used "early" for what is now called "limited". */
export function normaliseEvidence(value: unknown): Evidence {
  if (value === "early") return "limited";
  return (evidenceOrder as string[]).includes(String(value)) ? (value as Evidence) : "insufficient";
}

export function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatShortDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
