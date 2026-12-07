import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllArticles, getArticle, getArticlesByTopic, formatDate } from "@/lib/articles";
import { getTopic } from "@/content/topics";
import { getTerm } from "@/content/glossary";
import EvidenceBadge from "@/components/EvidenceBadge";
import ArticleCard from "@/components/ArticleCard";

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return { title: article.title, description: article.summary };
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();
  const topic = getTopic(article.topic);
  const terms = article.terms.map(getTerm).filter((t) => t !== undefined);
  const related = getArticlesByTopic(article.topic)
    .filter((a) => a.slug !== article.slug)
    .slice(0, 2);

  return (
    <div className="mx-auto max-w-5xl px-5">
      <article className="py-12">
        <header className="max-w-3xl mb-10">
          <div className="flex flex-wrap items-center gap-2 text-base text-ink-faint mb-4">
            {topic && (
              <Link
                href={`/topics/${topic.slug}`}
                className={`font-semibold ${topic.accent} hover:underline underline-offset-4`}
              >
                {topic.emoji} {topic.name}
              </Link>
            )}
            <span aria-hidden>·</span>
            <time dateTime={article.date}>{formatDate(article.date)}</time>
          </div>
          <h1 className="text-3xl md:text-4xl mb-5">{article.title}</h1>
          <p className="text-xl text-ink-soft mb-6">{article.summary}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <EvidenceBadge evidence={article.evidence} withHint />
          </div>
        </header>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div>
            <aside className="rounded-2xl bg-honey-soft/60 border border-honey/30 p-6 mb-10 max-w-3xl">
              <h2 className="text-lg mb-3">The short version</h2>
              <ul className="space-y-2 list-disc ml-5 text-ink">
                {article.takeaways.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </aside>

            <div className="prose-cozy" dangerouslySetInnerHTML={{ __html: article.bodyHtml }} />

            <section className="mt-12 rounded-2xl border border-line bg-paper p-6 max-w-3xl">
              <h2 className="text-lg mb-2">The original study</h2>
              <p className="text-ink-soft mb-1">
                <span className="text-ink font-semibold">{article.source.title}</span>
              </p>
              <p className="text-ink-soft mb-3">
                {article.source.journal}, {article.source.year} · {article.studyType}
              </p>
              <a
                href={article.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block font-semibold text-terracotta-deep underline underline-offset-4"
              >
                Read the original ↗
              </a>
            </section>

            <p className="mt-8 text-sm text-ink-faint max-w-3xl">
              This is a plain-language explanation of published research, not medical advice. Studies
              describe groups of people; your situation may differ. Talk to a doctor before changing
              medication, diet or training.
            </p>
          </div>

          <aside className="lg:sticky lg:top-6 self-start space-y-8">
            {terms.length > 0 && (
              <div className="rounded-2xl border border-line bg-paper p-5">
                <h2 className="text-lg mb-3">Words in this study</h2>
                <dl className="space-y-3">
                  {terms.map((t) => (
                    <div key={t.slug}>
                      <dt className="font-semibold text-ink">
                        <Link href={`/glossary#${t.slug}`} className="hover:text-terracotta-deep">
                          {t.term}
                        </Link>
                      </dt>
                      <dd className="text-base text-ink-soft">{t.plain}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="pb-8">
          <h2 className="text-2xl mb-6">More on {topic?.name.toLowerCase()}</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {related.map((a) => (
              <ArticleCard key={a.slug} article={a} showTopic={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
