import Link from "next/link";
import { CircleCheck, CircleDashed, TriangleAlert, UserCheck } from "lucide-react";
import { formatDate } from "@/lib/article-format";
import { reviewSteps, stageLabel, type ReviewFacts, type WorkflowStage } from "@/lib/editorial";

/** One-line state for the top of a summary and for cards. */
export function StageChip({ stage }: { stage: WorkflowStage }) {
  const tone =
    stage === "correction-required"
      ? "bg-warn-bg text-warn"
      : stage === "human-reviewed" || stage === "expert-reviewed"
        ? "ev-strong"
        : "bg-sunk text-ink-soft";
  const Icon =
    stage === "correction-required"
      ? TriangleAlert
      : stage === "human-reviewed" || stage === "expert-reviewed"
        ? UserCheck
        : CircleDashed;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[0.82rem] font-semibold ${tone}`}>
      <Icon aria-hidden className="h-3.5 w-3.5" strokeWidth={2.25} />
      {stageLabel[stage].label}
    </span>
  );
}

/** Every check this summary has and has not had, in order. */
export default function ReviewStatus({ facts }: { facts: ReviewFacts }) {
  const steps = reviewSteps(facts);
  return (
    <section aria-labelledby="review-heading" className="card p-6">
      <h2 id="review-heading" className="mb-1 text-[1.25rem]">
        How this summary was made and checked
      </h2>
      <p className="mb-5 text-[0.95rem] text-ink-soft">
        We show each step, including the ones that have not happened yet.
      </p>
      <ol className="space-y-4">
        {steps.map((s) => (
          <li key={s.key} className="flex gap-3">
            {s.done ? (
              <CircleCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-link" />
            ) : (
              <CircleDashed aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ink-faint" />
            )}
            <div>
              <p className="font-semibold text-ink">
                {s.title}
                <span className="sr-only">{s.done ? " (done)" : " (not done)"}</span>
                {s.date && <span className="ml-2 font-normal text-ink-faint">{formatDate(s.date)}</span>}
              </p>
              <p className="text-[0.97rem] text-ink-soft">{s.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      {facts.correctionRequired && (
        <p className="mt-5 flex gap-3 rounded-lg bg-warn-bg p-4 text-[0.97rem] text-warn">
          <TriangleAlert aria-hidden className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            <strong>Correction in progress.</strong> {facts.correctionRequired}
          </span>
        </p>
      )}
      <p className="mt-5 text-[0.95rem]">
        <Link href="/how-we-work" className="link">
          Read the editorial methodology
        </Link>
      </p>
    </section>
  );
}
