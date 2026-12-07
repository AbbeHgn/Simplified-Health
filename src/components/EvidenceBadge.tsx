import { evidenceLabel, type Evidence } from "@/lib/article-format";

export default function EvidenceBadge({
  evidence,
  withHint = false,
}: {
  evidence: Evidence;
  withHint?: boolean;
}) {
  const e = evidenceLabel[evidence];
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span
        className={`inline-block rounded-full px-3 py-0.5 text-sm font-semibold ${e.className}`}
        title={e.hint}
      >
        {e.label}
      </span>
      {withHint && <span className="text-sm text-ink-faint">{e.hint}</span>}
    </span>
  );
}
