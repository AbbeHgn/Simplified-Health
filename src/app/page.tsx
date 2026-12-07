import Link from "next/link";
import { topics } from "@/content/topics";
import { getAllArticles, getArticlesByTopic } from "@/lib/articles";
import ArticleCard from "@/components/ArticleCard";
import TopicCard from "@/components/TopicCard";

export default function HomePage() {
  const latest = getAllArticles().slice(0, 6);

  return (
    <div className="mx-auto max-w-5xl px-5">
      <section className="py-16 md:py-24 max-w-3xl">
        <p className="text-terracotta font-semibold mb-4">New research, explained simply</p>
        <h1 className="text-4xl md:text-5xl mb-6">
          Health and fitness science, without the long words.
        </h1>
        <p className="text-xl text-ink-soft mb-8 max-w-2xl">
          We read new studies on muscle, heart, brain and sleep, and rewrite them in everyday
          language. What was tested, what they found, how much to trust it, and what it means for
          you. Every summary links to the original study.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="#latest"
            className="rounded-full bg-terracotta px-6 py-3 font-semibold text-white hover:bg-terracotta-deep"
          >
            Read the latest
          </Link>
          <Link
            href="/glossary"
            className="rounded-full border border-line bg-paper px-6 py-3 font-semibold text-ink hover:border-ink-faint"
          >
            Decode the jargon
          </Link>
        </div>
      </section>

      <section className="pb-16">
        <h2 className="text-2xl mb-6">Pick a topic</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((t) => (
            <TopicCard key={t.slug} topic={t} count={getArticlesByTopic(t.slug).length} />
          ))}
        </div>
      </section>

      <section id="latest" className="pb-8 scroll-mt-8">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-2xl">Latest summaries</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {latest.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-3xl bg-paper border border-line p-8 md:p-10 max-w-3xl">
        <h2 className="text-2xl mb-3">A calm newsletter is on the way</h2>
        <p className="text-ink-soft">
          Soon you&apos;ll be able to get the best new findings by email, once a week. No daily
          blasts, no tricks, one click to leave. Check back here shortly.
        </p>
      </section>
    </div>
  );
}
