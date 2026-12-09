import {
  Armchair,
  BicepsFlexed,
  Dumbbell,
  Flame,
  Footprints,
  House,
  Moon,
  Salad,
  Target,
  Timer,
  TrendingUp,
  Utensils,
  Weight,
  type LucideIcon,
} from "lucide-react";

/** Small named icons for lists that are defined as data (plans, habits, tips). */
const glyphs = {
  armchair: Armchair,
  biceps: BicepsFlexed,
  dumbbell: Dumbbell,
  flame: Flame,
  footprints: Footprints,
  house: House,
  moon: Moon,
  salad: Salad,
  target: Target,
  timer: Timer,
  trending: TrendingUp,
  utensils: Utensils,
  weight: Weight,
} satisfies Record<string, LucideIcon>;

export type GlyphName = keyof typeof glyphs;

export default function Glyph({ name, className = "h-5 w-5" }: { name: GlyphName; className?: string }) {
  const Icon = glyphs[name];
  return <Icon aria-hidden className={className} strokeWidth={1.75} />;
}

/** The same icon on a soft square, used at the top of cards. */
export function GlyphTile({ name, size = "md" }: { name: GlyphName; size?: "md" | "lg" }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-lg bg-tint text-link ${
        size === "lg" ? "h-12 w-12" : "h-10 w-10"
      }`}
    >
      <Glyph name={name} className={size === "lg" ? "h-6 w-6" : "h-5 w-5"} />
    </span>
  );
}
