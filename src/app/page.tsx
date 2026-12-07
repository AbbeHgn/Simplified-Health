import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";
import { topics } from "@/content/topics";
import { getAllArticles, getArticlesByTopic, toCardData } from "@/lib/articles";
import ArticleCard from "@/components/ArticleCard";
import TopicCard from "@/components/TopicCard";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `${site.name}: new summaries` }] },
  },
};

export default function HomePage() {
  const all = getAllArticles();
  const total = all.length;
  const latest = all.slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl px-5">
      <section className="py-16 md:py-24 max-w-3xl">
        <p className="text-terracotta-deep font-semibold mb-4">New research, explained simply</p>
        <h1 className="text-4xl md:text-5xl mb-6">
          Health and fitness science, without the long words.
        </h1>
        <p className="text-xl text-ink-soft mb-8 max-w-2xl">
          We read new studies on training, food, sleep, heart, brain and living longer, and rewrite
          them in everyday language. What was tested, what they found, how much to trust it, and what it means for
          you. Every summary links to the original study.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="#latest"
            className="rounded-full bg-button px-6 py-3 font-semibold text-white hover:bg-button-hover"
          >
            Read the latest
          </Link>
          <Link
            href="/workouts"
            className="rounded-full border border-line bg-paper px-6 py-3 font-semibold text-ink hover:border-ink-faint"
          >
            Get a workout plan
          </Link>
        </div>
      </section>

      <section className="pb-16">
        <h2 className="text-2xl mb-6">Pick a topic</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => (
            <TopicCard key={t.slug} topic={t} count={getArticlesByTopic(t.slug).length} />
          ))}
        </div>
      </section>

      <section className="pb-16">
        <div className="rounded-3xl bg-rose-soft p-6 md:p-10 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
          <div>
            <p className="font-semibold text-terracotta-deep mb-2">New: workouts</p>
            <h2 className="text-3xl mb-3">Turn the research into a training week</h2>
            <p className="text-ink-soft mb-6">
              Answer six quick questions and get a plan with exercises, sets and reps that fits your
              goal, your schedule and your equipment. Or start with this week&apos;s featured plan.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/workouts/plan-finder"
                className="rounded-full bg-button px-6 py-3 font-semibold text-white hover:bg-button-hover"
              >
                Find my plan
              </Link>
              <Link
                href="/workouts"
                className="rounded-full border border-line bg-paper px-6 py-3 font-semibold text-ink hover:border-ink-faint"
              >
                Plan of the week
              </Link>
            </div>
          </div>
          <ul className="grid gap-3 text-ink">
            <li className="rounded-2xl bg-paper p-4">
              <span aria-hidden className="mr-2">💪</span>
              <span className="font-semibold">Plans by goal.</span>{" "}
              <span className="text-ink-soft">Build muscle, get stronger, lose fat or stay healthy.</span>
            </li>
            <li className="rounded-2xl bg-paper p-4">
              <span aria-hidden className="mr-2">⏱️</span>
              <span className="font-semibold">Short on time?</span>{" "}
              <Link href="/workouts#busy" className="text-ink-soft underline underline-offset-4 hover:text-ink">
                The basics for busy people
              </Link>
            </li>
            <li className="rounded-2xl bg-paper p-4">
              <span aria-hidden className="mr-2">🔬</span>
              <span className="font-semibold">Every choice has a source.</span>{" "}
              <span className="text-ink-soft">Each plan links to the studies behind it.</span>
            </li>
          </ul>
        </div>
      </section>

      <section id="latest" className="pb-8 scroll-mt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
          <h2 className="text-2xl">Latest summaries</h2>
          <Link href="/research" className="font-semibold text-terracotta-deep underline underline-offset-4">
            Search all {total} summaries →
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {latest.map((a) => (
            <ArticleCard key={a.slug} article={toCardData(a)} />
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-3xl bg-paper border border-line p-8 md:p-10 max-w-3xl">
        <h2 className="text-2xl mb-3">Only have time once a week?</h2>
        <p className="text-ink-soft mb-5">
          The weekly roundup puts each week&apos;s new studies on one page, with the one thing worth
          remembering from each. A calm email version is on the way: once a week, no tricks, one
          click to leave.
        </p>
        <Link
          href="/weekly"
          className="inline-block rounded-full border border-line bg-cream px-6 py-3 font-semibold text-ink hover:border-ink-faint"
        >
          Read this week&apos;s roundup
        </Link>
      </section>
    </div>
  );
}
