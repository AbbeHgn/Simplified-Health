import type { Metadata } from "next";
import Link from "next/link";
import { getArticlesByTopic, formatDate } from "@/lib/articles";
import { buildPlan, presets } from "@/lib/workouts/plan";
import { getCurrentWeek } from "@/lib/week";
import ArticleCard from "@/components/ArticleCard";
import PresetCard from "@/components/workouts/PresetCard";

export const metadata: Metadata = {
  title: "Workout plans built on research",
  description:
    "A new plan of the week, ready-made plans for every goal, a plan finder that fits your week, and the basics for busy people. Every choice links to a study.",
  alternates: { canonical: "/workouts" },
};

const basics = [
  {
    emoji: "🚶",
    title: "Move for 150 minutes a week",
    text: "That is about 22 minutes a day of anything that makes you breathe a bit harder, like brisk walking or cycling. It doesn't need to be in one go, and any amount beats none.",
    source: "World Health Organization guidelines",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/",
    external: true,
  },
  {
    emoji: "💪",
    title: "Do two short strength sessions",
    text: "People who did 30 to 60 minutes of muscle strengthening a week had a 10 to 17% lower risk of early death, heart disease and cancer. Two half-hour sessions cover it.",
    source: "Pooled analysis of 16 long-term studies",
    href: "https://pubmed.ncbi.nlm.nih.gov/35228201/",
    external: true,
  },
  {
    emoji: "👟",
    title: "Collect steps through the day",
    text: "The risk of early death fell as daily steps rose, levelling off around 8,000 to 10,000 for under-60s and 6,000 to 8,000 for over-60s. Stairs, errands and phone calls on foot all count.",
    source: "Pooled analysis of 15 studies",
    href: "https://pubmed.ncbi.nlm.nih.gov/35247352/",
    external: true,
  },
  {
    emoji: "🪑",
    title: "Break up long sitting",
    text: "The WHO advises limiting the time you spend sitting and swapping some of it for movement of any kind. Stand up, stretch or walk for a couple of minutes each hour.",
    source: "World Health Organization guidelines",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/",
    external: true,
  },
  {
    emoji: "🌙",
    title: "Protect seven to eight hours of sleep",
    text: "Across 1.4 million people, those sleeping around 7 to 8 hours lived longest. Have your last coffee early: caffeine six hours before bed still cost people an hour of sleep.",
    source: "Our summaries on sleep",
    href: "/topics/sleep",
    external: false,
  },
  {
    emoji: "🥗",
    title: "Add plants before you cut anything",
    text: "Every extra 200 g of fruit and veg a day was linked to about 8% lower risk of heart disease. A Mediterranean-style diet with olive oil or nuts cut heart attacks and strokes by about 30% in a large trial.",
    source: "Our summaries on heart health",
    href: "/topics/heart-health",
    external: false,
  },
];

export default async function WorkoutsPage() {
  const { week, monday } = await getCurrentWeek();
  const featured = presets[week % presets.length];
  const plan = buildPlan(featured.input);
  const others = presets.filter((p) => p.slug !== featured.slug);
  const fresh = getArticlesByTopic("muscle-growth").slice(0, 2);

  return (
    <div className="mx-auto max-w-5xl px-5">
      <section className="py-14 md:py-20 max-w-3xl">
        <p className="text-terracotta-deep font-semibold mb-4">Workouts</p>
        <h1 className="text-4xl md:text-5xl mb-6">Workout plans built on the research.</h1>
        <p className="text-xl text-ink-soft mb-8 max-w-2xl">
          No fads and no guesswork. Each plan follows what studies say about how often to train, how
          many sets to do and how hard to push, and links to those studies so you can check.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/workouts/plan-finder"
            className="rounded-full bg-button px-6 py-3 font-semibold text-white hover:bg-button-hover"
          >
            Find my plan
          </Link>
          <Link
            href="#busy"
            className="rounded-full border border-line bg-paper px-6 py-3 font-semibold text-ink hover:border-ink-faint"
          >
            I&apos;m busy, give me the basics
          </Link>
        </div>
      </section>

      <section aria-labelledby="plan-of-the-week" className="rounded-3xl bg-rose-soft p-6 md:p-10">
        <p className="font-semibold text-terracotta-deep mb-2">
          Plan of the week · week {week}, from {formatDate(monday)}
        </p>
        <h2 id="plan-of-the-week" className="text-3xl mb-3">
          <span aria-hidden className="mr-2">
            {featured.emoji}
          </span>
          {featured.name}
        </h2>
        <p className="text-xl text-ink-soft max-w-3xl mb-2">{featured.blurb}</p>
        <p className="text-ink-soft max-w-3xl mb-6">
          <span className="font-semibold text-ink">Best for:</span> {featured.forWho}
        </p>

        <div className="grid gap-4 md:grid-cols-3 mb-6">
          {plan.days.slice(0, 3).map((d) => (
            <div key={d.weekday} className="rounded-2xl bg-paper p-5">
              <p className="text-sm font-semibold text-ink-faint">{d.weekday}</p>
              <p className="font-serif text-lg font-semibold text-ink mb-2">{d.name}</p>
              <ul className="text-base text-ink-soft space-y-0.5">
                {d.exercises.slice(0, 4).map((e) => (
                  <li key={e.name}>
                    {e.name} <span className="text-ink-faint whitespace-nowrap">{e.sets} × {e.reps}</span>
                  </li>
                ))}
                {d.exercises.length > 4 && (
                  <li className="text-ink-faint">and {d.exercises.length - 4} more</li>
                )}
              </ul>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-paper/70 p-5 mb-6 max-w-3xl">
          <p className="font-semibold text-ink mb-1">Why it works</p>
          <ul className="list-disc ml-5 text-ink-soft space-y-1">
            {plan.evidence.slice(0, 2).map((e) => (
              <li key={e.title}>
                <span className="text-ink font-semibold">{e.title}.</span> {e.text}
              </li>
            ))}
          </ul>
        </div>

        <Link
          href={`/workouts/${featured.slug}`}
          className="inline-block rounded-full bg-button px-6 py-3 font-semibold text-white hover:bg-button-hover"
        >
          See the full plan
        </Link>
        <p className="mt-4 text-sm text-ink-soft">A different plan is featured every Monday.</p>
      </section>

      <section className="py-14">
        <div className="rounded-3xl border border-line bg-paper p-6 md:p-10 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div>
            <h2 className="text-2xl mb-2">Want one made for you?</h2>
            <p className="text-ink-soft max-w-2xl">
              Answer six quick questions: your goal, how many days you can train, your experience,
              your time, your equipment and, if you like, your weight, height and age. You get a full
              week with exercises, sets, reps and a protein target.
            </p>
          </div>
          <Link
            href="/workouts/plan-finder"
            className="justify-self-start rounded-full bg-button px-6 py-3 font-semibold text-white hover:bg-button-hover whitespace-nowrap"
          >
            Open the plan finder
          </Link>
        </div>
      </section>

      <section className="pb-14">
        <h2 className="text-2xl mb-2">Plans by goal</h2>
        <p className="text-ink-soft mb-6 max-w-2xl">Ready to use. Pick the one closest to what you want.</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <PresetCard preset={featured} />
          {others.map((p) => (
            <PresetCard key={p.slug} preset={p} />
          ))}
        </div>
      </section>

      <section id="busy" className="pb-14 scroll-mt-8">
        <div className="rounded-3xl bg-sage-soft p-6 md:p-10">
          <p className="font-semibold text-sage-deep mb-2">For busy people</p>
          <h2 className="text-3xl mb-3">The basics that keep you healthy</h2>
          <p className="text-xl text-ink-soft max-w-3xl mb-8">
            You don&apos;t need a perfect routine. These six habits carry most of the benefit, and
            none of them needs a gym.
          </p>
          <ul className="grid gap-4 md:grid-cols-2">
            {basics.map((b) => (
              <li key={b.title} className="rounded-2xl bg-paper p-5">
                <h3 className="text-xl mb-2">
                  <span aria-hidden className="mr-2">
                    {b.emoji}
                  </span>
                  {b.title}
                </h3>
                <p className="text-ink-soft mb-3">{b.text}</p>
                {b.external ? (
                  <a
                    href={b.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-semibold text-terracotta-deep underline underline-offset-4"
                  >
                    {b.source} ↗
                  </a>
                ) : (
                  <Link
                    href={b.href}
                    className="text-base font-semibold text-terracotta-deep underline underline-offset-4"
                  >
                    {b.source} →
                  </Link>
                )}
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-2xl bg-paper p-5 md:p-6">
            <h3 className="text-xl mb-3">A busy week that ticks every box</h3>
            <ul className="grid gap-x-8 gap-y-2 text-ink-soft sm:grid-cols-2">
              <li>
                <span className="font-semibold text-ink">Monday and Thursday:</span> 30 minutes of
                strength at home
              </li>
              <li>
                <span className="font-semibold text-ink">Every day:</span> a brisk 20 to 25 minute
                walk
              </li>
              <li>
                <span className="font-semibold text-ink">At work:</span> stand up and move for two
                minutes each hour
              </li>
              <li>
                <span className="font-semibold text-ink">At night:</span> last coffee by early
                afternoon, seven to eight hours in bed
              </li>
            </ul>
            <Link
              href="/workouts/busy-week-minimum"
              className="mt-5 inline-block rounded-full bg-button px-6 py-3 font-semibold text-white hover:bg-button-hover"
            >
              See the two 30-minute sessions
            </Link>
          </div>
        </div>
      </section>

      {fresh.length > 0 && (
        <section className="pb-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
            <h2 className="text-2xl">Fresh research on training</h2>
            <Link
              href="/topics/muscle-growth"
              className="font-semibold text-terracotta-deep underline underline-offset-4"
            >
              All muscle growth summaries →
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {fresh.map((a) => (
              <ArticleCard key={a.slug} article={a} showTopic={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
