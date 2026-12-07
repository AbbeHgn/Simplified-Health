import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, toCardData } from "@/lib/articles";
import { getTopic } from "@/content/topics";
import { getWeeks } from "@/lib/weekly";
import ArticleCard from "@/components/ArticleCard";

export const metadata: Metadata = {
  title: "The weekly roundup",
  description:
    "One page per week: every new study we explained, with the single most useful takeaway from each. Come back on Mondays.",
  alternates: { canonical: "/weekly" },
};

function formatRange(monday: string, sunday: string): string {
  const day = (iso: string) =>
    new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  return `${day(monday)} to ${formatDate(sunday)}`;
}

export default function WeeklyPage() {
  const weeks = getWeeks();

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <header className="max-w-3xl mb-10">
        <p className="text-terracotta-deep font-semibold mb-3">The weekly roundup</p>
        <h1 className="text-4xl mb-4">What the research said, week by week</h1>
        <p className="text-xl text-ink-soft">
          New summaries arrive most days. If you only visit once a week, this is the page to read:
          each week&apos;s studies in one place, with the one thing worth remembering from each.
        </p>
      </header>

      {weeks.length > 1 && (
        <nav aria-label="Weeks" className="mb-10 flex flex-wrap gap-2 text-base">
          {weeks.slice(0, 12).map((w, i) => (
            <a
              key={w.monday}
              href={`#week-${w.monday}`}
              className="rounded-full border border-line bg-paper px-4 py-1.5 font-semibold text-ink-soft hover:border-ink-faint hover:text-ink"
            >
              {i === 0 ? "Latest" : formatDate(w.monday).replace(/ \d{4}$/, "")}
            </a>
          ))}
        </nav>
      )}

      <div className="space-y-16">
        {weeks.map((w, i) => (
          <section key={w.monday} id={`week-${w.monday}`} className="scroll-mt-8">
            <div className="mb-6">
              <h2 className="text-2xl mb-1">
                {i === 0 ? "Latest week: " : ""}
                {formatRange(w.monday, w.sunday)}
              </h2>
              <p className="text-ink-soft">
                {w.articles.length} new {w.articles.length === 1 ? "summary" : "summaries"}
              </p>
            </div>

            <div className="rounded-3xl bg-honey-soft/60 border border-honey/30 p-6 md:p-8 mb-6">
              <h3 className="text-xl mb-4">The week in {w.articles.length === 1 ? "one line" : `${w.articles.length} lines`}</h3>
              <ul className="space-y-3">
                {w.articles.map((a) => {
                  const topic = getTopic(a.topic);
                  return (
                    <li key={a.slug} className="flex gap-3">
                      <span aria-hidden className="text-xl leading-7">
                        {topic?.emoji}
                      </span>
                      <span>
                        {a.takeaways[0] ?? a.summary}{" "}
                        <Link
                          href={`/articles/${a.slug}`}
                          className="font-semibold text-terracotta-deep underline underline-offset-4 whitespace-nowrap"
                        >
                          Read more →
                        </Link>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {w.articles.map((a) => (
                <ArticleCard key={a.slug} article={toCardData(a)} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
