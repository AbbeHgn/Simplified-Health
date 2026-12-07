import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllArticles, getArticle, getArticlesByTopic, formatDate, toCardData } from "@/lib/articles";
import { getTopic } from "@/content/topics";
import { getTerm } from "@/content/glossary";
import EvidenceBadge from "@/components/EvidenceBadge";
import ArticleCard from "@/components/ArticleCard";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.summary,
      url: `/articles/${article.slug}`,
      publishedTime: article.date,
      section: getTopic(article.topic)?.name,
    },
  };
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    datePublished: article.date,
    articleSection: topic?.name,
    inLanguage: "en",
    mainEntityOfPage: `${site.url}/articles/${article.slug}`,
    author: { "@type": "Organization", name: site.name, url: site.url },
    publisher: { "@type": "Organization", name: site.name, url: site.url },
    isBasedOn: {
      "@type": "ScholarlyArticle",
      name: article.source.title,
      url: article.source.url,
      isPartOf: { "@type": "Periodical", name: article.source.journal },
    },
  };

  return (
    <div className="mx-auto max-w-5xl px-5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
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
            <span aria-hidden>·</span>
            <span>{article.readingMinutes} min read</span>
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

            <section className="mt-6 rounded-2xl bg-sky-soft px-5 py-4 text-base text-ink max-w-3xl">
              <h2 className="font-sans text-base font-semibold mb-2">How this summary was made</h2>
              <ul className="space-y-1.5">
                <li className="flex gap-2">
                  <span aria-hidden>✍️</span>
                  <span>Written by an AI model from the original study, in our own words.</span>
                </li>
                {article.accuracyCheck ? (
                  <li className="flex gap-2">
                    <span aria-hidden>🔎</span>
                    <span>
                      Accuracy check passed on {formatDate(article.accuracyCheck.date)}: a second,
                      independent AI pass compared {article.accuracyCheck.claims} claims and numbers
                      with the study.
                    </span>
                  </li>
                ) : (
                  <li className="flex gap-2">
                    <span aria-hidden>🔎</span>
                    <span>The independent accuracy check has not been run on this summary yet.</span>
                  </li>
                )}
                {article.reviewed ? (
                  <li className="flex gap-2">
                    <span aria-hidden>👤</span>
                    <span>
                      Read against the study by {article.reviewed.by} on{" "}
                      {formatDate(article.reviewed.date)}.
                    </span>
                  </li>
                ) : (
                  <li className="flex gap-2">
                    <span aria-hidden>👤</span>
                    <span>Not yet checked by a person.</span>
                  </li>
                )}
              </ul>
              <p className="mt-3">
                <Link href="/how-we-work" className="font-semibold underline underline-offset-4">
                  How we work and how to report a mistake
                </Link>
              </p>
            </section>

            {article.corrections.length > 0 && (
              <section className="mt-6 rounded-2xl border border-line bg-paper px-5 py-4 text-base max-w-3xl">
                <h2 className="font-sans text-base font-semibold mb-2">Changes to this summary</h2>
                <ul className="space-y-1.5 text-ink-soft">
                  {article.corrections.map((c) => (
                    <li key={`${c.date}-${c.note}`}>
                      <span className="font-semibold text-ink">{formatDate(c.date)}:</span> {c.note}
                    </li>
                  ))}
                </ul>
              </section>
            )}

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
              <ArticleCard key={a.slug} article={toCardData(a)} showTopic={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
