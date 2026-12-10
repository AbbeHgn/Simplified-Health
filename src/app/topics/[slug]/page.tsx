import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, SearchX } from "lucide-react";
import { topics, getTopic } from "@/content/topics";
import { getActiveTopics, getArticlesByTopic, toCardData } from "@/lib/articles";
import ArticleCard from "@/components/ArticleCard";
import PageHeader from "@/components/PageHeader";
import TopicVideos from "@/components/TopicVideos";
import TopicIcon from "@/components/ui/TopicIcon";
import { videos } from "@/content/videos";
import { pageMetadata } from "@/lib/metadata";

/* An address that was not built ahead of time waits for its real answer, so an unknown one
   gets a proper "not found" (404) on the very first request and not an empty page shell. */
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return topics.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/topics/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return {};
  const empty = getArticlesByTopic(topic.slug).length === 0;
  return pageMetadata({
    title: `${topic.name} research, explained`,
    description: topic.description,
    path: `/topics/${topic.slug}`,
    // A topic with no summaries yet is kept out of search results until it has one.
    noindex: empty,
  });
}

export default async function TopicPage({ params }: PageProps<"/topics/[slug]">) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();
  const articles = getArticlesByTopic(topic.slug);
  const others = getActiveTopics().filter((t) => t.slug !== topic.slug);

  return (
    <>
      <PageHeader
        trail={[
          { name: "Research", href: "/research" },
          { name: topic.name, href: `/topics/${topic.slug}` },
        ]}
        icon={<TopicIcon name={topic.icon} className="h-6 w-6" />}
        title={topic.name}
        lead={topic.description}
      />

      <div className="container-page py-12 md:py-14">
        <section aria-labelledby="summaries-h">
          <h2 id="summaries-h" className="mb-6 text-2xl">
            {articles.length === 0
              ? "No summaries yet"
              : `${articles.length} ${articles.length === 1 ? "summary" : "summaries"}`}
          </h2>
          {articles.length === 0 ? (
            <div className="card max-w-2xl p-7">
              <span className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-sunk text-ink-soft">
                <SearchX aria-hidden className="h-5 w-5" />
              </span>
              <p className="mb-2 text-ink">
                We have not published a summary in this topic yet.
              </p>
              <p className="mb-5 text-ink-soft">
                Our search looks for new studies here, and nothing is published until a study passes the
                selection rules and the accuracy check. We would rather show an empty page than fill it with weak
                material.
              </p>
              <Link href="/research" className="btn btn-primary">
                Browse all research
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((a) => (
                <ArticleCard key={a.slug} article={toCardData(a)} showTopic={false} />
              ))}
            </div>
          )}
        </section>

        <TopicVideos videos={videos[topic.slug] ?? []} />

        {(topic.slug === "muscle-growth" || topic.slug === "fat-loss" || topic.slug === "cardio") && (
          <section className="card mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 p-6 md:p-8">
            <div className="mr-auto max-w-2xl">
              <h2 className="mb-2 text-2xl">Put it into practice</h2>
              <p className="text-ink-soft">
                See the research turned into a training week, or answer a few questions and get a plan that fits yours.
              </p>
            </div>
            <Link href="/workouts/plan-finder" className="btn btn-primary">
              Find my workout
            </Link>
          </section>
        )}

        {others.length > 0 && (
          <nav aria-labelledby="other-topics-h" className="mt-14 border-t border-line pt-10">
            <h2 id="other-topics-h" className="mb-4 text-xl">
              Other topics
            </h2>
            <ul className="flex flex-wrap gap-2.5">
              {others.map((t) => (
                <li key={t.slug}>
                  <Link
                    href={`/topics/${t.slug}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-surface px-3.5 font-semibold text-ink-soft hover:border-line-strong hover:text-ink"
                  >
                    <TopicIcon name={t.icon} className="h-4 w-4 text-link" />
                    {t.name}
                    <span className="text-[0.85rem] font-normal text-ink-faint">{t.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </>
  );
}
