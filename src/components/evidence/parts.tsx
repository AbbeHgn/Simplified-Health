import Link from "next/link";
import { CircleDashed, PenLine, UserCheck } from "lucide-react";
import { formatDate } from "@/lib/article-format";
import {
  lastReviewed,
  sourceKinds,
  verdicts,
  type EvidencePage,
  type EvidenceSource,
  type Point,
  type Verdict,
} from "@/lib/evidence-pages";
import { reportUrl } from "@/lib/site";

/** The small numbers after a statement that lead to its sources further down the page. */
function Refs({ ids, sources }: { ids: string[]; sources: EvidenceSource[] }) {
  return (
    <span className="whitespace-nowrap text-[0.85rem]">
      {" "}
      {ids.map((id, i) => {
        const n = sources.findIndex((s) => s.id === id) + 1;
        return (
          <span key={id}>
            {i > 0 && " "}
            <a href={`#source-${n}`} className="text-link underline underline-offset-2" aria-label={`Source ${n}`}>
              [{n}]
            </a>
          </span>
        );
      })}
    </span>
  );
}

export function PointText({ point, sources }: { point: Point; sources: EvidenceSource[] }) {
  return (
    <>
      {point.text}
      <Refs ids={point.sources} sources={sources} />
    </>
  );
}

export function PointList({ points, sources }: { points: Point[]; sources: EvidenceSource[] }) {
  return (
    <ul className="ml-5 list-disc space-y-3 text-ink-soft marker:text-ink-faint">
      {points.map((p) => (
        <li key={p.text}>
          <PointText point={p} sources={sources} />
        </li>
      ))}
    </ul>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-3 scroll-mt-24 text-[1.5rem]">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function SourceList({ sources }: { sources: EvidenceSource[] }) {
  return (
    <ol className="ml-5 list-decimal space-y-4 text-[0.95rem] text-ink-soft marker:text-ink-faint">
      {sources.map((s, i) => (
        <li key={s.id} id={`source-${i + 1}`} className="scroll-mt-24">
          <span className="font-semibold text-ink">{sourceKinds[s.kind]}.</span> {s.citation}{" "}
          <a href={s.url} className="break-words text-link underline underline-offset-2" rel="noopener noreferrer">
            Open the source
          </a>
          <span className="block text-ink-faint">
            What we read: {s.read} Checked on {formatDate(s.checked)}.
          </span>
        </li>
      ))}
    </ol>
  );
}

export function VerdictChip({ verdict, size = "sm" }: { verdict: Verdict; size?: "sm" | "md" }) {
  const v = verdicts[verdict];
  return (
    <span
      className={`inline-flex items-center rounded-md font-semibold ${v.tone} ${
        size === "md" ? "px-3 py-1 text-base" : "px-2 py-0.5 text-[0.82rem]"
      }`}
    >
      {v.label}
    </span>
  );
}

/** Who has read the page, and who has not. Built from the file's own review records. */
export function ReviewBox({ page, path }: { page: EvidencePage; path: string }) {
  const reviewed = page.reviewed;
  const expert = page.expertReviewed;
  return (
    <aside aria-labelledby="review-h" className="card p-5">
      <h2 id="review-h" className="mb-3 text-[1.15rem]">
        How this page was made and checked
      </h2>
      <ul className="space-y-3 text-[0.95rem] text-ink-soft">
        <li className="flex gap-2.5">
          <PenLine aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-link" />
          <span>
            <span className="font-semibold text-ink">AI-assisted draft.</span> Written by an AI model from the sources
            listed, on {formatDate(page.drafted)}.
          </span>
        </li>
        {reviewed && (
          <li className="flex gap-2.5">
            <UserCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-link" />
            <span>
              <span className="font-semibold text-ink">Read by a person.</span> {reviewed.by} read it against its sources
              on {formatDate(reviewed.date)}.
            </span>
          </li>
        )}
        <li className="flex gap-2.5">
          {expert ? (
            <UserCheck aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-link" />
          ) : (
            <CircleDashed aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-ink-faint" />
          )}
          <span>
            {expert ? (
              <>
                <span className="font-semibold text-ink">Expert review.</span> {expert.by} ({expert.credentials}) reviewed
                it on {formatDate(expert.date)}.
              </>
            ) : (
              <>
                <span className="font-semibold text-ink">No expert review.</span> Nobody with medical or scientific
                training has reviewed this page.
              </>
            )}
          </span>
        </li>
      </ul>
      {page.corrections.length > 0 && (
        <div className="mt-4 border-t border-line pt-4 text-[0.95rem] text-ink-soft">
          <p className="mb-1 font-semibold text-ink">Changes since publication</p>
          <ul className="space-y-1">
            {page.corrections.map((c) => (
              <li key={c.date + c.note}>
                {formatDate(c.date)}: {c.note}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 text-[0.95rem]">
        <a href={reportUrl(page.title, path)} className="link" rel="noopener noreferrer">
          Report something that looks wrong
        </a>
      </p>
      <p className="mt-2 text-[0.95rem]">
        <Link href="/how-we-work" className="link">
          Read the editorial methodology
        </Link>
      </p>
    </aside>
  );
}

export function LastReviewed({ page }: { page: EvidencePage }) {
  const date = lastReviewed(page);
  if (!date) return null;
  return (
    <p className="mt-4 text-[0.95rem] text-ink-faint">
      Last reviewed <time dateTime={date}>{formatDate(date)}</time> · {page.sources.length} sources
    </p>
  );
}

/** Shown on an index page while it has nothing to list, with the reason. */
export function NothingYet({ what, steps }: { what: string; steps: string[] }) {
  return (
    <div className="max-w-[44rem]">
      <div className="rounded-xl border border-line bg-surface p-5 md:p-6">
        <h2 className="mb-2 text-[1.35rem]">No {what} has been published yet</h2>
        <p className="text-ink-soft">
          These pages sum up several studies at once, so a mistake would matter more than on a summary of one study.
          Each page therefore waits until a person has read it against every one of its sources. None has passed that
          step so far, and we would rather show nothing than something unchecked.
        </p>
      </div>
      <h2 className="mb-3 mt-10 text-[1.35rem]">How a page gets here</h2>
      <ol className="ml-5 list-decimal space-y-2 text-ink-soft marker:text-ink-faint">
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <p className="mt-8 text-ink-soft">
        In the meantime, every{" "}
        <Link href="/research" className="link">
          research summary
        </Link>{" "}
        covers one study and shows how strong its evidence is.
      </p>
    </div>
  );
}
