/**
 * The editorial workflow. A summary's review state is worked out from facts
 * recorded in its file, never typed in by hand as a label, so a page cannot
 * show "human reviewed" unless a named person and a date are on record.
 */

export type ReviewFacts = {
  /** Written by an AI model in the daily pipeline */
  generated: boolean;
  /** An independent AI pass compared the claims with the study */
  accuracyCheck?: { date: string; claims: number };
  /** A named person read the summary against the study */
  reviewed?: { by: string; date: string };
  /** A person with relevant professional training reviewed it */
  expertReviewed?: { by: string; credentials: string; date: string };
  /** A known problem is waiting to be fixed */
  correctionRequired?: string;
  corrections: { date: string; note: string }[];
};

export type WorkflowStage =
  | "draft"
  | "ai-checked"
  | "human-review-pending"
  | "human-reviewed"
  | "expert-reviewed"
  | "correction-required";

export const stageLabel: Record<WorkflowStage, { label: string; description: string }> = {
  draft: {
    label: "Draft",
    description: "Written but not checked. Drafts are never shown on the site.",
  },
  "ai-checked": {
    label: "AI accuracy check passed",
    description: "A second, independent AI pass compared the claims and numbers with the study.",
  },
  "human-review-pending": {
    label: "Human review pending",
    description: "No person has read this summary against the study yet.",
  },
  "human-reviewed": {
    label: "Human reviewed",
    description: "A named person has read this summary against the study.",
  },
  "expert-reviewed": {
    label: "Expert reviewed",
    description: "A person with relevant professional training has reviewed this summary.",
  },
  "correction-required": {
    label: "Correction in progress",
    description: "A problem has been reported and is being fixed.",
  },
};

/** The single headline state shown on cards and at the top of a summary. */
export function reviewStage(f: ReviewFacts): WorkflowStage {
  if (f.correctionRequired) return "correction-required";
  if (f.expertReviewed) return "expert-reviewed";
  if (f.reviewed) return "human-reviewed";
  return "human-review-pending";
}

export type ReviewStep = {
  key: "written" | "ai-check" | "human" | "expert";
  done: boolean;
  title: string;
  detail: string;
  date?: string;
};

/** The steps a summary has and has not been through, in order. */
export function reviewSteps(f: ReviewFacts): ReviewStep[] {
  const steps: ReviewStep[] = [
    {
      key: "written",
      done: true,
      title: "AI-assisted writing",
      detail: "Written by an AI model from the original study, in our own words.",
    },
    f.accuracyCheck
      ? {
          key: "ai-check",
          done: true,
          title: "AI accuracy check",
          detail: `A second, independent AI pass compared ${f.accuracyCheck.claims} claims and numbers with the study.`,
          date: f.accuracyCheck.date,
        }
      : {
          key: "ai-check",
          done: false,
          title: "AI accuracy check",
          detail: "This summary does not have a passed accuracy check on record.",
        },
    f.reviewed
      ? {
          key: "human",
          done: true,
          title: "Human review",
          detail: `Read against the study by ${f.reviewed.by}.`,
          date: f.reviewed.date,
        }
      : {
          key: "human",
          done: false,
          title: "Human review",
          detail: "Pending. No person has read this summary against the study yet.",
        },
  ];
  if (f.expertReviewed) {
    steps.push({
      key: "expert",
      done: true,
      title: "Expert review",
      detail: `Reviewed by ${f.expertReviewed.by}, ${f.expertReviewed.credentials}.`,
      date: f.expertReviewed.date,
    });
  }
  return steps;
}

/** Latest date on which the text of the summary changed, if it ever did. */
export function lastUpdated(f: Pick<ReviewFacts, "corrections">): string | undefined {
  return f.corrections.map((c) => c.date).sort().at(-1);
}

/** Latest date on which anyone, AI or person, checked the summary against the study. */
export function lastVerified(f: ReviewFacts): string | undefined {
  return [f.accuracyCheck?.date, f.reviewed?.date, f.expertReviewed?.date]
    .filter((d): d is string => Boolean(d))
    .sort()
    .at(-1);
}
