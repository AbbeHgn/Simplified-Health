/* Helpers with no file access, so they are safe to use in the browser too. */

export type Evidence = "strong" | "moderate" | "early" | "mixed";

export const evidenceLabel: Record<Evidence, { label: string; hint: string; className: string }> = {
  strong: {
    label: "Strong evidence",
    hint: "Large trials or a meta-analysis of many good studies.",
    className: "bg-sage-soft text-sage-deep",
  },
  moderate: {
    label: "Moderate evidence",
    hint: "Good studies, but fewer of them or with some limits.",
    className: "bg-sky-soft text-sky-deep",
  },
  early: {
    label: "Early evidence",
    hint: "A small or single study. Interesting, not settled.",
    className: "bg-honey-soft text-honey-deep",
  },
  mixed: {
    label: "Mixed evidence",
    hint: "Studies disagree, or a big trial didn't confirm earlier hopes.",
    className: "bg-plum-soft text-plum-deep",
  },
};

export function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
