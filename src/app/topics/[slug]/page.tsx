import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { topics, getTopic } from "@/content/topics";
import { getArticlesByTopic, toCardData } from "@/lib/articles";
import ArticleCard from "@/components/ArticleCard";
import TopicVideos from "@/components/TopicVideos";
import { videos } from "@/content/videos";

export function generateStaticParams() {
  return topics.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/topics/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return {};
  return {
    title: topic.name,
    description: topic.description,
    alternates: { canonical: `/topics/${topic.slug}` },
  };
}

export default async function TopicPage({ params }: PageProps<"/topics/[slug]">) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();
  const articles = getArticlesByTopic(topic.slug);

  return (
    <div className="mx-auto max-w-5xl px-5">
      <section className={`mt-8 rounded-3xl ${topic.tint} px-8 py-12 md:px-12`}>
        <div className="text-4xl mb-4" aria-hidden>
          {topic.emoji}
        </div>
        <h1 className="text-4xl mb-3">{topic.name}</h1>
        <p className="text-xl text-ink-soft max-w-2xl">{topic.description}</p>
      </section>

      <section className="py-12">
        <h2 className="text-2xl mb-6">
          {articles.length} {articles.length === 1 ? "summary" : "summaries"}
        </h2>
        {articles.length === 0 ? (
          <p className="text-ink-soft max-w-2xl">
            No summaries here yet. This section is new, and the daily search adds studies as soon as
            good ones are published. Check back in a few days.
          </p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {articles.map((a) => (
              <ArticleCard key={a.slug} article={toCardData(a)} showTopic={false} />
            ))}
          </div>
        )}
      </section>

      <TopicVideos videos={videos[topic.slug] ?? []} />

      {(topic.slug === "muscle-growth" || topic.slug === "fat-loss") && (
        <section className="rounded-3xl border border-line bg-paper p-6 md:p-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <div className="max-w-2xl mr-auto">
            <h2 className="text-2xl mb-2">Put it into practice</h2>
            <p className="text-ink-soft">
              See the research turned into a training week, or answer six questions and get a plan
              that fits yours.
            </p>
          </div>
          <Link
            href="/workouts"
            className="rounded-full bg-button px-6 py-3 font-semibold text-white hover:bg-button-hover"
          >
            Browse workout plans
          </Link>
        </section>
      )}
    </div>
  );
}
