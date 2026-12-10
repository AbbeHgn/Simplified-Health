import Link from "next/link";
import { ArrowLeftRight } from "lucide-react";
import Glyph, { type GlyphName } from "@/components/ui/Glyph";
import type { Plan, PlannedDay } from "@/lib/workouts/types";
import { equipmentLabel, goalLabel, levelLabel } from "@/lib/workouts/plan";
import { priorityText } from "@/lib/workouts/export";
import { demoSearchUrl, guides } from "@/lib/workouts/guides";

function DayCard({
  day,
  index,
  onSwap,
}: {
  day: PlannedDay;
  index: number;
  onSwap?: (key: string, from: string, to: string) => void;
}) {
  return (
    <section className="print-break-avoid card p-5 md:p-6">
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
          <li key={ex.key} className="grid gap-x-4 gap-y-1 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <p className="font-semibold text-ink">
                <span className="text-ink-faint font-normal mr-2">{i + 1}.</span>
                {ex.name}
              </p>
              <p className="text-base text-ink-soft sm:ml-6">{ex.cue}</p>
              {ex.alternative && (
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-ink-soft sm:ml-6">
                  <span>
                    <span className="font-semibold text-ink">Alternative:</span> {ex.alternative.name}
                  </span>
                  {onSwap && (
                    <button
                      type="button"
                      onClick={() => onSwap(ex.key, ex.name, ex.alternative!.name)}
                      aria-label={`Swap ${ex.name} for ${ex.alternative.name}`}
                      className="no-print -my-1 inline-flex min-h-9 items-center gap-1.5 rounded-md border border-line px-2.5 text-[0.92rem] font-semibold text-link hover:border-ink-faint"
                    >
                      <ArrowLeftRight aria-hidden className="h-3.5 w-3.5" />
                      Swap
                    </button>
                  )}
                </p>
              )}
              {guides[ex.name] && (
                <details className="no-print group text-base sm:ml-6 mt-1">
                  <summary className="cursor-pointer font-semibold text-link underline underline-offset-4 decoration-primary/40 marker:text-primary">
                    How to do it
                  </summary>
                  <div className="mt-2 space-y-2 rounded-xl bg-canvas p-3 text-ink-soft">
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
                        className="link"
                      >
                        Watch it done (video search)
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
              {ex.extraSet && <span className="block text-[0.92rem] text-ink-faint">one set added (priority)</span>}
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
    <section className="print-break-avoid card p-5 md:p-6">
      <h3 className="text-xl mb-1">Hard sets per muscle each week</h3>
      <p className="text-base text-ink-soft mb-5">
        The dotted line marks 10 sets, our practical target. In{" "}
        <Link
          href="/articles/how-many-sets-per-week-to-build-muscle"
          className="underline underline-offset-4 decoration-primary/50 hover:decoration-primary"
        >
          the research
        </Link>{" "}
        more weekly sets went with more growth, without a proven best number. Fewer sets still build
        muscle. Helper muscles count as half a set, like triceps in a bench press.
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
                className="absolute inset-y-0 left-0 rounded-full bg-primary"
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

function TipList({ title, icon, items }: { title: string; icon: GlyphName; items: string[] }) {
  return (
    <section className="print-break-avoid card p-5 md:p-6">
      <h3 className="mb-3 flex items-center gap-2.5 text-xl">
        <span className="text-link">
          <Glyph name={icon} />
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

export default function PlanView({
  plan,
  headingLevel = "h2",
  onSwap,
}: {
  plan: Plan;
  headingLevel?: "h1" | "h2";
  /** Given by the plan finder, where a reader can swap an exercise for its alternative. */
  onSwap?: (key: string, from: string, to: string) => void;
}) {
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
            <li key={chip} className="rounded-md bg-tint px-2.5 py-1 text-[0.92rem] font-semibold text-link">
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
          . Most exercises name an alternative that trains the same muscles with the same equipment
          {onSwap
            ? ". Press Swap to use it instead: the choice is remembered in this browser."
            : ", for when the first one is taken, hurts or just does not suit you."}
        </p>
        {plan.priority && (
          <p className="mb-5 max-w-3xl rounded-xl bg-tint p-4 text-ink">
            {priorityText(plan)}
            {plan.priority.extraSets > 0 && (
              <>
                {" "}
                In{" "}
                <Link href="/articles/how-many-sets-per-week-to-build-muscle" className="underline underline-offset-4">
                  the research
                </Link>{" "}
                more weekly sets went with more growth, without a proven best number.
              </>
            )}
          </p>
        )}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {plan.days.map((d, i) => (
            <DayCard key={d.weekday} day={d} index={i} onSwap={onSwap} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl mb-5">How to make it work</h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <TipList title="How hard to push" icon="target" items={[plan.effort]} />
          <TipList title="How to progress" icon="trending" items={plan.progression} />
          <TipList title="Eating" icon="utensils" items={plan.nutrition} />
          <TipList title="Moving outside your sessions" icon="footprints" items={plan.movement} />
          <TipList title="Rest and sleep" icon="moon" items={plan.recovery} />
          {input.goal !== "health" && <VolumeChart plan={plan} />}
        </div>
      </section>

      <section className="print-break-avoid rounded-xl bg-tint p-5 md:p-6">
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
          The main rules in this plan follow published research, listed here. Other details, such as
          which exercises are chosen and how to add weight, follow common coaching practice.
        </p>
        <ul className="grid gap-4 md:grid-cols-2">
          {plan.evidence.map((e) => (
            <li key={e.title} className="print-break-avoid card p-5">
              <p className="font-serif text-lg font-semibold text-ink mb-1">{e.title}</p>
              <p className="text-base text-ink-soft mb-2">{e.text}</p>
              {e.external ? (
                <a
                  href={e.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link text-base"
                >
                  Read the study
                </a>
              ) : (
                <Link
                  href={e.href}
                  className="link text-base"
                >
                  Read our plain-language summary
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
