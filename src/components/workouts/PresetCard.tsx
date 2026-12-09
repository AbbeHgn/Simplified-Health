import Link from "next/link";
import type { Preset } from "@/lib/workouts/plan";
import { equipmentLabel, goalLabel, levelLabel } from "@/lib/workouts/plan";
import { GlyphTile } from "@/components/ui/Glyph";

export default function PresetCard({ preset }: { preset: Preset }) {
  const { input } = preset;
  return (
    <Link href={`/workouts/${preset.slug}`} className="card card-link group flex h-full flex-col p-6">
      <span className="mb-4">
        <GlyphTile name={preset.icon} />
      </span>
      <h3 className="mb-1 text-xl group-hover:text-link">{preset.name}</h3>
      <p className="mb-4 text-ink-soft">{preset.blurb}</p>
      <p className="mt-auto text-[0.85rem] text-ink-faint">
        {goalLabel[input.goal]} · {input.days} days · {input.minutes} min · {levelLabel[input.level]} ·{" "}
        {equipmentLabel[input.equipment]}
      </p>
    </Link>
  );
}
