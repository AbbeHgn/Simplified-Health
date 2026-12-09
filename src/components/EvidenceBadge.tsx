import { ArrowLeftRight, CircleHelp } from "lucide-react";
import { evidenceLabel, type Evidence } from "@/lib/article-format";

const bars: Partial<Record<Evidence, number>> = { strong: 3, moderate: 2, limited: 1 };

/** A small level meter, so the rating does not rely on colour alone. */
function Meter({ evidence }: { evidence: Evidence }) {
  const filled = bars[evidence];
  if (filled === undefined) {
    const Icon = evidence === "mixed" ? ArrowLeftRight : CircleHelp;
    return <Icon aria-hidden className="h-3.5 w-3.5" strokeWidth={2.25} />;
  }
  return (
    <svg viewBox="0 0 14 12" className="h-3 w-3.5" aria-hidden>
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={i * 5}
          y={8 - i * 4}
          width="3.4"
          height={4 + i * 4}
          rx="1"
          fill="currentColor"
          opacity={i < filled ? 1 : 0.28}
        />
      ))}
    </svg>
  );
}

export default function EvidenceBadge({
  evidence,
  withHint = false,
  size = "sm",
}: {
  evidence: Evidence;
  withHint?: boolean;
  size?: "sm" | "md";
}) {
  const e = evidenceLabel[evidence];
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <span
        className={`inline-flex items-center gap-1.5 rounded-md font-semibold ${e.className} ${
          size === "md" ? "px-2.5 py-1 text-[0.95rem]" : "px-2 py-0.5 text-[0.82rem]"
        }`}
      >
        <Meter evidence={evidence} />
        {e.label}
      </span>
      {withHint && <span className="text-[0.95rem] text-ink-soft">{e.hint}</span>}
    </span>
  );
}
