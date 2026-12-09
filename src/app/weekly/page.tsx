import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, toCardData } from "@/lib/articles";
import { getTopic } from "@/content/topics";
import { getWeeks } from "@/lib/weekly";
import { ArrowRight } from "lucide-react";
import ArticleCard from "@/components/ArticleCard";
import PageHeader from "@/components/PageHeader";
import TopicIcon from "@/components/ui/TopicIcon";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "The weekly roundup",
  description:
    "One page per week: every new study we explained, with the single most useful takeaway from each. Come back on Mondays.",
  path: "/weekly",
});

function formatRange(monday: string, sunday: string): string {
  const day = (iso: string) =>
    new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  return `${day(monday)} to ${formatDate(sunday)}`;
}

export default function WeeklyPage() {
  const weeks = getWeeks();

  return (
    <>
      <PageHeader
        trail={[{ name: "This week", href: "/weekly" }]}
        eyebrow="The weekly roundup"
        title="What the research said, week by week"
        lead="New summaries arrive most days. If you only visit once a week, this is the page to read: each week's studies in one place, with the one thing worth remembering from each."
      />
      <div className="container-page py-10 md:py-14">
      {weeks.length > 1 && (
        <nav aria-label="Weeks" className="mb-10 flex flex-wrap gap-2 text-base">
          {weeks.slice(0, 12).map((w, i) => (
            <a
              key={w.monday}
              href={`#week-${w.monday}`}
              className="inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 font-semibold text-ink-soft hover:border-line-strong hover:text-ink"
            >
              {i === 0 ? "Latest" : formatDate(w.monday).replace(/ \d{4}$/, "")}
            </a>
          ))}
        </nav>
      )}

      <div className="space-y-16">
        {weeks.map((w, i) => (
          <section key={w.monday} id={`week-${w.monday}`} className="scroll-mt-24">
            <div className="mb-6">
              <h2 className="text-2xl mb-1">
                {i === 0 ? "Latest week: " : ""}
                {formatRange(w.monday, w.sunday)}
              </h2>
              <p className="text-ink-soft">
                {w.articles.length} new {w.articles.length === 1 ? "summary" : "summaries"}
              </p>
            </div>

            <div className="mb-6 rounded-xl bg-tint p-6 md:p-8">
              <h3 className="text-xl mb-4">The week in {w.articles.length === 1 ? "one line" : `${w.articles.length} lines`}</h3>
              <ul className="space-y-3">
                {w.articles.map((a) => {
                  const topic = getTopic(a.topic);
                  return (
                    <li key={a.slug} className="flex gap-3">
                      {topic && (
                        <span className="mt-1 text-link">
                          <TopicIcon name={topic.icon} className="h-5 w-5" />
                        </span>
                      )}
                      <span>
                        {a.takeaways[0] ?? a.summary}{" "}
                        <Link
                          href={`/articles/${a.slug}`}
                          className="link inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          Read the summary
                          <span className="sr-only">: {a.title}</span>
                          <ArrowRight aria-hidden className="h-4 w-4" />
                        </Link>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {w.articles.map((a) => (
                <ArticleCard key={a.slug} article={toCardData(a)} />
              ))}
            </div>
          </section>
        ))}
      </div>
      </div>
    </>
  );
}
