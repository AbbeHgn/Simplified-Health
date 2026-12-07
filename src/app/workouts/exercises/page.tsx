import type { Metadata } from "next";
import Link from "next/link";
import { library, slotLabel, slotMuscles } from "@/lib/workouts/exercises";
import { demoSearchUrl, guides } from "@/lib/workouts/guides";
import { equipmentLabel } from "@/lib/workouts/plan";
import type { Equipment, Muscle, Slot } from "@/lib/workouts/types";

export const metadata: Metadata = {
  title: "Exercise guide: how to do every exercise in our plans",
  description:
    "Set-up, the movement, the most common mistake and a video link for every exercise in the workout plans, for the gym, for dumbbells at home and with no equipment.",
  alternates: { canonical: "/workouts/exercises" },
};

const muscleName: Record<Muscle, string> = {
  chest: "chest",
  back: "back",
  shoulders: "shoulders",
  quads: "front thighs",
  hamstrings: "back thighs",
  glutes: "glutes",
  biceps: "biceps",
  triceps: "triceps",
  calves: "calves",
  core: "core",
};

const equipmentOrder: Equipment[] = ["gym", "dumbbells", "bodyweight"];

function exercisesFor(equipment: Equipment) {
  const seen = new Set<string>();
  const list: { name: string; cue: string; slot: Slot }[] = [];
  for (const slot of Object.keys(library[equipment]) as Slot[]) {
    for (const option of library[equipment][slot]) {
      if (seen.has(option.name)) continue;
      seen.add(option.name);
      list.push({ ...option, slot });
    }
  }
  return list;
}

export default function ExerciseGuidePage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <nav aria-label="Breadcrumb" className="text-base text-ink-faint mb-6">
        <Link href="/workouts" className="font-semibold text-terracotta-deep hover:underline underline-offset-4">
          Workouts
        </Link>
        <span aria-hidden className="mx-2">
          ›
        </span>
        <span>Exercise guide</span>
      </nav>

      <header className="max-w-3xl mb-8">
        <h1 className="text-3xl md:text-4xl mb-4">Exercise guide</h1>
        <p className="text-xl text-ink-soft">
          How to do every exercise in our plans: how to set up, how to move, and the mistake most
          people make. Words only go so far, so each one also links to videos of the movement.
        </p>
      </header>

      <nav aria-label="Equipment" className="mb-10 flex flex-wrap gap-2 text-base">
        {equipmentOrder.map((eq) => (
          <a
            key={eq}
            href={`#${eq}`}
            className="rounded-full border border-line bg-paper px-4 py-1.5 font-semibold text-ink-soft hover:border-ink-faint hover:text-ink"
          >
            {equipmentLabel[eq]}
          </a>
        ))}
      </nav>

      <div className="space-y-14">
        {equipmentOrder.map((eq) => (
          <section key={eq} id={eq} className="scroll-mt-8">
            <h2 className="text-2xl mb-5">{equipmentLabel[eq]}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {exercisesFor(eq).map((ex) => {
                const guide = guides[ex.name];
                const muscles = (Object.entries(slotMuscles[ex.slot]) as [Muscle, number][])
                  .sort((a, b) => b[1] - a[1])
                  .map(([m]) => muscleName[m]);
                return (
                  <article key={ex.name} className="rounded-2xl border border-line bg-paper p-5">
                    <p className="text-sm font-semibold text-ink-faint">
                      {slotLabel[ex.slot]} · works {muscles.join(", ")}
                    </p>
                    <h3 className="text-xl mb-3">{ex.name}</h3>
                    <dl className="space-y-2 text-base text-ink-soft">
                      {guide && (
                        <div>
                          <dt className="inline font-semibold text-ink">Set up: </dt>
                          <dd className="inline">{guide.setup}</dd>
                        </div>
                      )}
                      <div>
                        <dt className="inline font-semibold text-ink">The movement: </dt>
                        <dd className="inline">{ex.cue}</dd>
                      </div>
                      {guide && (
                        <div>
                          <dt className="inline font-semibold text-ink">Common mistake: </dt>
                          <dd className="inline">{guide.mistake}</dd>
                        </div>
                      )}
                    </dl>
                    <a
                      href={demoSearchUrl(ex.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-block text-base font-semibold text-terracotta-deep underline underline-offset-4"
                    >
                      Watch it done (video search) ↗
                    </a>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <p className="mt-10 text-sm text-ink-faint max-w-3xl">
        These descriptions are general guidance, not coaching. If an exercise hurts in a sharp or
        unusual way, stop. A session or two with a qualified trainer is the fastest way to learn the
        big lifts safely.
      </p>
    </div>
  );
}
