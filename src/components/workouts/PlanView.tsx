import Link from "next/link";
import type { Plan, PlannedDay } from "@/lib/workouts/types";
import { equipmentLabel, goalLabel, levelLabel } from "@/lib/workouts/plan";
import { demoSearchUrl, guides } from "@/lib/workouts/guides";

function DayCard({ day, index }: { day: PlannedDay; index: number }) {
  return (
    <section className="print-break-avoid rounded-2xl border border-line bg-paper p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 mb-1">
        <h3 className="text-xl">
          <span className="text-ink-faint font-sans text-base font-semibold mr-2">Day {index + 1}</span>
          {day.name}
        </h3>
        <p className="text-base text-ink-faint">
          {day.weekday} · about {day.estimatedMinutes} min
        </p>
      </div>
      <p className="text-ink-soft mb-4">{day.focus}</p>
      <ol className="divide-y divide-line border-t border-line">
        {day.exercises.map((ex, i) => (
          <li key={ex.name} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className="font-semibold text-ink">
                <span className="text-ink-faint font-normal mr-2">{i + 1}.</span>
                {ex.name}
              </p>
              <p className="text-base text-ink-soft sm:ml-6">{ex.cue}</p>
              {guides[ex.name] && (
                <details className="no-print group text-base sm:ml-6 mt-1">
                  <summary className="cursor-pointer font-semibold text-terracotta-deep underline underline-offset-4 decoration-terracotta/40 marker:text-terracotta">
                    How to do it
                  </summary>
                  <div className="mt-2 space-y-2 rounded-xl bg-cream p-3 text-ink-soft">
                    <p>
                      <span className="font-semibold text-ink">Set up: </span>
                      {guides[ex.name].setup}
                    </p>
                    <p>
                      <span className="font-semibold text-ink">Common mistake: </span>
                      {guides[ex.name].mistake}
                    </p>
                    <p>
                      <a
                        href={demoSearchUrl(ex.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-terracotta-deep underline underline-offset-4"
                      >
                        Watch it done (video search) ↗
                      </a>
                    </p>
                  </div>
                </details>
              )}
            </div>
            <p className="text-base sm:text-right whitespace-nowrap sm:ml-0 ml-0">
              <span className="font-semibold text-ink">
                {ex.sets} × {ex.reps}
              </span>
              <span className="text-ink-faint"> · rest {ex.rest}</span>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function VolumeChart({ plan }: { plan: Plan }) {
  const max = Math.max(20, ...plan.volume.map((v) => v.sets));
  const target = (10 / max) * 100;
  return (
    <section className="print-break-avoid rounded-2xl border border-line bg-paper p-5 md:p-6">
      <h3 className="text-xl mb-1">Hard sets per muscle each week</h3>
      <p className="text-base text-ink-soft mb-5">
        The dotted line marks 10 sets, where{" "}
        <Link
          href="/articles/how-many-sets-per-week-to-build-muscle"
          className="underline underline-offset-4 decoration-terracotta/50 hover:decoration-terracotta"
        >
          the research
        </Link>{" "}
        saw the most growth. Five to nine sets still builds muscle. Helper muscles count as half a
        set, like triceps in a bench press.
      </p>
      <ul className="space-y-2.5">
        {plan.volume.map((v) => (
          <li
            key={v.muscle}
            className="grid grid-cols-[6.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 text-base"
            title={`${v.label}: ${v.sets} sets a week`}
          >
            <span className="text-ink-soft">{v.label}</span>
            <span className="relative block h-3 rounded-full bg-line/60" aria-hidden>
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-sage"
                style={{ width: `${Math.max((v.sets / max) * 100, v.sets > 0 ? 3 : 0)}%` }}
              />
              <span
                className="absolute -inset-y-1 border-l-2 border-dotted border-ink-faint"
                style={{ left: `${target}%` }}
              />
            </span>
            <span className="text-right font-semibold tabular-nums text-ink">{v.sets}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TipList({ title, emoji, items }: { title: string; emoji: string; items: string[] }) {
  return (
    <section className="print-break-avoid rounded-2xl border border-line bg-paper p-5 md:p-6">
      <h3 className="text-xl mb-3">
        <span aria-hidden className="mr-2">
          {emoji}
        </span>
        {title}
      </h3>
      <ul className="space-y-2 list-disc ml-5 text-ink-soft">
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </section>
  );
}

export default function PlanView({ plan, headingLevel = "h2" }: { plan: Plan; headingLevel?: "h1" | "h2" }) {
  const H = headingLevel;
  const { input } = plan;
  return (
    <div className="space-y-10">
      <header>
        <H className={headingLevel === "h1" ? "text-3xl md:text-4xl mb-3" : "text-3xl mb-3"}>{plan.title}</H>
        <p className="text-xl text-ink-soft max-w-3xl mb-5">{plan.summary}</p>
        <ul className="flex flex-wrap gap-2 text-base">
          {[
            goalLabel[input.goal],
            plan.splitName,
            levelLabel[input.level],
            equipmentLabel[input.equipment],
            `${input.minutes} min sessions`,
          ].map((chip) => (
            <li key={chip} className="rounded-full bg-honey-soft px-3 py-0.5 font-semibold text-honey-deep">
              {chip}
            </li>
          ))}
        </ul>
      </header>

      <section>
        <h2 className="text-2xl mb-2">Your week</h2>
        <p className="text-ink-soft mb-5 max-w-3xl">
          The weekdays are a suggestion. Move them to fit your life, and start each session with five
          minutes of easy movement and a light set of the first exercise. &ldquo;3 × 8–12&rdquo; means
          three sets of 8 to 12 repetitions. New to an exercise? Open &ldquo;How to do it&rdquo;
          under its name, or see the{" "}
          <Link href="/workouts/exercises" className="underline underline-offset-4">
            full exercise guide
          </Link>
          .
        </p>
        <div className="grid gap-5 lg:grid-cols-2">
          {plan.days.map((d, i) => (
            <DayCard key={d.weekday} day={d} index={i} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl mb-5">How to make it work</h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <TipList title="How hard to push" emoji="🎯" items={[plan.effort]} />
          <TipList title="How to progress" emoji="📈" items={plan.progression} />
          <TipList title="Eating" emoji="🍽️" items={plan.nutrition} />
          <TipList title="Moving outside your sessions" emoji="🚶" items={plan.movement} />
          <TipList title="Rest and sleep" emoji="🌙" items={plan.recovery} />
          {input.goal !== "health" && <VolumeChart plan={plan} />}
        </div>
      </section>

      <section className="print-break-avoid rounded-2xl bg-rose-soft p-5 md:p-6">
        <h2 className="text-xl mb-3">Good to know before you start</h2>
        <ul className="space-y-2 list-disc ml-5 text-ink">
          {plan.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl mb-2">The research behind this plan</h2>
        <p className="text-ink-soft mb-5 max-w-3xl">
          Every choice in the plan follows a study. Here are the main ones.
        </p>
        <ul className="grid gap-4 md:grid-cols-2">
          {plan.evidence.map((e) => (
            <li key={e.title} className="print-break-avoid rounded-2xl border border-line bg-paper p-5">
              <p className="font-serif text-lg font-semibold text-ink mb-1">{e.title}</p>
              <p className="text-base text-ink-soft mb-2">{e.text}</p>
              {e.external ? (
                <a
                  href={e.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-base font-semibold text-terracotta-deep underline underline-offset-4"
                >
                  Read the study ↗
                </a>
              ) : (
                <Link
                  href={e.href}
                  className="text-base font-semibold text-terracotta-deep underline underline-offset-4"
                >
                  Read our plain-language summary →
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      <p className="text-sm text-ink-faint max-w-3xl">
        This plan is general guidance built from published research. It is not medical advice and it
        does not know your health history. Talk to a doctor or physiotherapist before starting if you
        have a medical condition or an injury.
      </p>
    </div>
  );
}
