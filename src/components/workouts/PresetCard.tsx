import Link from "next/link";
import type { Preset } from "@/lib/workouts/plan";
import { equipmentLabel, goalLabel, levelLabel } from "@/lib/workouts/plan";

export default function PresetCard({ preset }: { preset: Preset }) {
  const { input } = preset;
  return (
    <Link
      href={`/workouts/${preset.slug}`}
      className="group flex flex-col rounded-2xl border border-line bg-paper p-6 transition hover:-translate-y-0.5 hover:border-ink-faint/50 hover:shadow-md"
    >
      <div className="text-3xl mb-3" aria-hidden>
        {preset.emoji}
      </div>
      <h3 className="text-xl mb-1 group-hover:text-terracotta-deep">{preset.name}</h3>
      <p className="text-ink-soft mb-4">{preset.blurb}</p>
      <p className="mt-auto text-sm text-ink-faint">
        {goalLabel[input.goal]} · {input.days} days · {input.minutes} min · {levelLabel[input.level]} ·{" "}
        {equipmentLabel[input.equipment]}
      </p>
    </Link>
  );
}
