import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, BookOpen, ChevronDown, Clock, LockOpen, Scale } from "lucide-react";
import { getAllArticles, getArticle, getRelatedArticles, toCardData } from "@/lib/articles";
import { evidenceLabel, formatDate } from "@/lib/article-format";
import { getTopic } from "@/content/topics";
import { getTerm } from "@/content/glossary";
import { pageMetadata } from "@/lib/metadata";
import { reportUrl, site } from "@/lib/site";
import ArticleActions from "@/components/ArticleActions";
import ArticleCard from "@/components/ArticleCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import StudyChart from "@/components/charts/StudyChart";
import EvidenceBadge from "@/components/EvidenceBadge";
import JsonLd from "@/components/JsonLd";
import ReadingProgress from "@/components/ReadingProgress";
import ReviewStatus, { StageChip } from "@/components/ReviewStatus";
import { TableOfContentsDesktop, TableOfContentsMobile } from "@/components/TableOfContents";
import TopicIcon from "@/components/ui/TopicIcon";

/* An address that was not built ahead of time waits for its real answer, so an unknown one
   gets a proper "not found" (404) on the very first request and not an empty page shell. */
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return getAllArticles().map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return pageMetadata({
    title: article.title,
    description: article.summary,
    path: `/articles/${article.slug}`,
    article: {
      published: article.date,
      modified: article.updated ?? article.date,
      section: getTopic(article.topic)?.name,
    },
  });
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-0.5 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="text-[0.92rem] font-semibold text-ink-faint">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

/**
 * What was read to write the summary, in the reader's words. Figures are never
 * read. Tables are read in summaries written from 10 December 2026 on.
 */
function whatWeRead(basis: "full-text" | "full-text-cut" | "abstract", tables: boolean): string {
  if (basis === "abstract") return "The published abstract only";
  const part = basis === "full-text" ? "The full text of the paper" : "The first part of the paper's text";
  const how = tables ? ", with its tables. Figures were not read, only their captions" : ", without its tables and figures";
  return `${part}${how}${basis === "full-text-cut" ? ". The paper was too long to read to the end" : ""}`;
}

function listInWords(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} or ${items.at(-1)}`;
}

function DateFact({ label, iso, none }: { label: string; iso?: string; none: string }) {
  return (
    <div>
      <dt className="text-[0.8rem] font-semibold uppercase tracking-wide text-ink-faint">{label}</dt>
      <dd className="text-[0.97rem] text-ink">
        {iso ? <time dateTime={iso}>{formatDate(iso)}</time> : <span className="text-ink-faint">{none}</span>}
      </dd>
    </div>
  );
}

export default async function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();
  const topic = getTopic(article.topic);
  const terms = article.terms.map(getTerm).filter((t) => t !== undefined);
  const related = getRelatedArticles(article, 3);
  const path = `/articles/${article.slug}`;
  const url = `${site.url}${path}`;
  const { source, study } = article;
  const rating = evidenceLabel[article.evidence];

  const studyFacts = [
    { label: "Participants", name: "the number of participants", value: study.participants },
    { label: "Who was studied", name: "who was studied", value: study.population },
    { label: "How long it ran", name: "how long it ran", value: study.duration },
    { label: "Funding", name: "who funded it", value: study.funding },
    { label: "Conflicts of interest", name: "the authors' declared conflicts of interest", value: study.conflicts },
  ];
  const missingFacts = studyFacts.filter((f) => !f.value).map((f) => f.name);

  const toc = [
    { id: "short-version", text: "The short version" },
    { id: "evidence-rating", text: "Evidence rating" },
    ...(article.charts.length > 0 ? [{ id: "key-numbers", text: "The key numbers" }] : []),
    ...article.headings,
    { id: "original-study", text: "The original study" },
    { id: "review-heading", text: "How it was checked" },
    { id: "history", text: "Revision history" },
  ];

  const history = [
    ...article.corrections.map((c) => ({ date: c.date, note: c.note })),
    { date: article.date, note: "First published." },
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    alternativeHeadline: article.finding,
    description: article.summary,
    datePublished: article.date,
    dateModified: article.updated ?? article.date,
    articleSection: topic?.name,
    inLanguage: "en",
    mainEntityOfPage: url,
    // Written by an AI model for the site. No person is named as author
    // because no person wrote it; a reviewer is only listed once one exists.
    author: { "@type": "Organization", name: site.name, url: site.url },
    publisher: { "@type": "Organization", name: site.name, url: site.url },
    ...(article.reviewed
      ? { reviewedBy: { "@type": "Person", name: article.reviewed.by }, lastReviewed: article.reviewed.date }
      : {}),
    isBasedOn: {
      "@type": "ScholarlyArticle",
      name: source.title,
      url: source.doi ? `https://doi.org/${source.doi}` : source.url,
      ...(source.doi ? { identifier: `doi:${source.doi}` } : {}),
      ...(source.published ? { datePublished: source.published } : {}),
      isPartOf: { "@type": "Periodical", name: source.journal },
    },
  };

  return (
    <>
      <ReadingProgress targetId="article" />
      <JsonLd data={jsonLd} />
      <div className="container-page pt-8 md:pt-10">
        <Breadcrumbs
          trail={[
            { name: "Research", href: "/research" },
            ...(topic ? [{ name: topic.name, href: `/topics/${topic.slug}` }] : []),
            { name: article.title, href: path },
          ]}
        />
      </div>

      <article id="article" className="container-page pb-16 pt-8">
        <header className="max-w-3xl">
          {topic && (
            <Link
              href={`/topics/${topic.slug}`}
              className="eyebrow -mt-2 mb-2 inline-flex min-h-11 items-center gap-1.5 hover:underline underline-offset-4"
            >
              <TopicIcon name={topic.icon} className="h-4 w-4" />
              {topic.name}
            </Link>
          )}
          <h1 className="mb-4 text-[2.1rem] leading-[1.12] md:text-5xl">{article.title}</h1>
          {article.finding && (
            <p className="mb-4 font-serif text-[1.35rem] leading-snug text-ink md:text-2xl">{article.finding}</p>
          )}
          <p className="mb-6 text-lg text-ink-soft">{article.summary}</p>

          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-0">
            <a href="#evidence-rating" className="inline-flex min-h-11 items-center rounded-md">
              <EvidenceBadge evidence={article.evidence} size="md" />
            </a>
            <a href="#review-heading" className="inline-flex min-h-11 items-center rounded-md">
              <StageChip stage={article.stage} />
            </a>
            <span className="inline-flex items-center gap-1.5 text-[0.92rem] text-ink-faint">
              <Clock aria-hidden className="h-4 w-4" />
              {article.readingMinutes} min read
            </span>
          </div>

          <dl className="mb-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-4 sm:grid-cols-4">
            <DateFact label="Study published" iso={source.published} none={String(source.year)} />
            <DateFact label="Summary published" iso={article.date} none="Not recorded" />
            <DateFact label="Last updated" iso={article.updated} none="No changes" />
            <DateFact label="Last verified" iso={article.verified} none="Not yet" />
          </dl>

          <ArticleActions
            slug={article.slug}
            title={article.title}
            topic={topic?.name ?? ""}
            url={url}
            reportHref={reportUrl(article.title, path)}
          />
        </header>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-14">
          <div className="min-w-0 max-w-[46rem] space-y-10">
            <TableOfContentsMobile items={toc} />

            <section id="short-version" aria-labelledby="short-version-h" className="scroll-mt-24 rounded-xl bg-tint p-6 md:p-7">
              <h2 id="short-version-h" className="mb-3 text-[1.35rem]">
                The short version
              </h2>
              <ul className="ml-5 list-disc space-y-2 text-ink marker:text-link">
                {article.takeaways.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <p className="mt-4 border-t border-line-strong/50 pt-4 text-[0.95rem] text-ink-soft">
                This page explains one piece of research. A single study or review cannot settle a broad question on
                its own, so read the rating below before acting on it.
              </p>
            </section>

            <section id="evidence-rating" aria-labelledby="evidence-rating-h" className="card scroll-mt-24 p-6 md:p-7">
              <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <h2 id="evidence-rating-h" className="text-[1.35rem]">
                  Evidence rating
                </h2>
                <EvidenceBadge evidence={article.evidence} size="md" />
              </div>
              <p className="text-ink-soft">
                <span className="font-semibold text-ink">What this rating means:</span> {rating.hint}
              </p>
              {article.evidenceReason && (
                <p className="mt-3 text-ink-soft">
                  <span className="font-semibold text-ink">Why this summary has it:</span> {article.evidenceReason}
                </p>
              )}
              <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem]">
                {!article.evidenceReason && article.evidenceSectionId && (
                  <a href={`#${article.evidenceSectionId}`} className="link">
                    Why this summary has this rating
                  </a>
                )}
                <Link href="/how-we-work#ratings" className="link">
                  How we rate evidence
                </Link>
              </p>
            </section>

            {article.charts.length > 0 && (
              <section id="key-numbers" aria-labelledby="key-numbers-h" className="scroll-mt-24">
                <h2 id="key-numbers-h" className="mb-2 text-[1.35rem]">
                  The key numbers
                </h2>
                <p className="mb-5 text-ink-soft">
                  {article.charts.length === 1 ? "This chart shows" : "These charts show"} numbers the study itself
                  reported. The text below explains what they do and do not mean.
                </p>
                <div className="space-y-6">
                  {article.charts.map((chart) => (
                    <StudyChart
                      key={chart.title}
                      chart={chart}
                      sourceHref={source.doi ? `https://doi.org/${source.doi}` : source.url}
                    />
                  ))}
                </div>
              </section>
            )}

            <div className="prose-cozy" dangerouslySetInnerHTML={{ __html: article.bodyHtml }} />

            <section id="original-study" aria-labelledby="original-study-h" className="card scroll-mt-24 p-6 md:p-7">
              <h2 id="original-study-h" className="mb-1 flex items-center gap-2.5 text-[1.35rem]">
                <BookOpen aria-hidden className="h-5 w-5 text-link" />
                The original study
              </h2>
              <p className="mb-4 text-ink-soft">
                The summary on this page is based on this one paper. Where a detail is missing we say so instead of
                guessing.
              </p>
              <p className="mb-1 font-serif text-[1.15rem] font-semibold leading-snug text-ink">{source.title}</p>
              {source.authors && <p className="mb-4 text-[0.97rem] text-ink-soft">{source.authors}</p>}
              <dl className="divide-y divide-line border-y border-line">
                <Fact label="Journal">
                  {source.journal}, {source.year}
                </Fact>
                {source.published && (
                  <Fact label="First published">
                    <time dateTime={source.published}>{formatDate(source.published)}</time>
                  </Fact>
                )}
                <Fact label="Type of study">{article.studyType}</Fact>
                {studyFacts
                  .filter((f) => f.value)
                  .map((f) => (
                    <Fact key={f.label} label={f.label}>
                      {/^(not |we did not find)/i.test(f.value!) ? <span className="text-ink-soft">{f.value}</span> : f.value}
                    </Fact>
                  ))}
                {study.basis && (
                  <Fact label="What we read">
                    {whatWeRead(study.basis, study.tables === true)}
                  </Fact>
                )}
                <Fact label="DOI">
                  {source.doi ? (
                    <a href={`https://doi.org/${source.doi}`} target="_blank" rel="noopener noreferrer" className="link break-all">
                      {source.doi}
                    </a>
                  ) : (
                    <span className="text-ink-soft">No DOI on record</span>
                  )}
                </Fact>
                {missingFacts.length > 0 && (
                  <Fact label="Not recorded">
                    <span className="text-ink-soft">
                      We did not record {listInWords(missingFacts)} when this summary was written, so we do not show{" "}
                      {missingFacts.length === 1 ? "it" : "them"}. The original study has the details.
                    </span>
                  </Fact>
                )}
              </dl>
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
                  Read the original study
                  <ArrowUpRight aria-hidden className="h-4 w-4" />
                </a>
                {source.openAccess === true && (
                  <span className="inline-flex items-center gap-1.5 text-[0.92rem] text-ink-soft">
                    <LockOpen aria-hidden className="h-4 w-4 text-link" />
                    The full paper is free to read
                  </span>
                )}
                {source.openAccess === false && (
                  <span className="text-[0.92rem] text-ink-faint">
                    The full paper may need a subscription. The abstract is free.
                  </span>
                )}
              </div>
            </section>

            <details className="card group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2.5 px-6 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <Scale aria-hidden className="h-5 w-5 text-link" />
                Three things to keep in mind when reading any study
                <ChevronDown aria-hidden className="ml-auto h-5 w-5 shrink-0 text-ink-faint transition-transform group-open:rotate-180" />
              </summary>
              <div className="space-y-3 border-t border-line px-6 py-5 text-ink-soft">
                <p>
                  <strong className="text-ink">A link is not a cause.</strong> When a study follows people without
                  assigning them to anything, it can show that two things go together. It cannot show that one causes
                  the other. Only trials that assign people at random can test cause and effect.
                </p>
                <p>
                  <strong className="text-ink">Statistically significant is not the same as important.</strong> A
                  result can be unlikely to be chance and still be too small to notice in daily life. We give the size
                  of an effect where the study reports it.
                </p>
                <p>
                  <strong className="text-ink">Studies describe groups.</strong> An average result across many people
                  does not tell you what will happen for one person.
                </p>
              </div>
            </details>

            <ReviewStatus facts={article} />

            <section id="history" aria-labelledby="history-h" className="scroll-mt-24">
              <h2 id="history-h" className="mb-3 text-[1.25rem]">
                Revision history
              </h2>
              <ol className="space-y-3 border-l-2 border-line pl-5">
                {history.map((h) => (
                  <li key={`${h.date}-${h.note}`} className="text-[0.97rem] text-ink-soft">
                    <time dateTime={h.date} className="block font-semibold text-ink">
                      {formatDate(h.date)}
                    </time>
                    {h.note}
                  </li>
                ))}
              </ol>
              <p className="mt-4 text-[0.95rem] text-ink-soft">
                Seen something that looks wrong?{" "}
                <a href={reportUrl(article.title, path)} target="_blank" rel="noopener noreferrer" className="link">
                  Report an inaccuracy
                </a>{" "}
                and read{" "}
                <Link href="/how-we-work#corrections" className="link">
                  how corrections work
                </Link>
                .
              </p>
            </section>

            <p className="border-t border-line pt-6 text-[0.92rem] text-ink-faint">
              This is a plain-language explanation of published research, not medical advice. Studies describe groups
              of people and your situation may differ. Talk to a doctor before changing medication, diet or training.
            </p>
          </div>

          <aside className="space-y-8 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start lg:overflow-y-auto">
            <TableOfContentsDesktop items={toc} />
            {terms.length > 0 && (
              <section aria-labelledby="terms-h" className="card p-5">
                <h2 id="terms-h" className="mb-3 text-[1.1rem]">
                  Words used in this summary
                </h2>
                <dl className="space-y-3">
                  {terms.map((t) => (
                    <div key={t.slug}>
                      <dt className="font-semibold text-ink">
                        <Link href={`/glossary#${t.slug}`} className="inline-flex min-h-6 items-center hover:text-link underline-offset-4 hover:underline">
                          {t.term}
                        </Link>
                      </dt>
                      <dd className="text-[0.95rem] text-ink-soft">{t.plain}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-h" className="border-t border-line bg-sunk/50 py-12 md:py-16">
          <div className="container-page">
            <h2 id="related-h" className="mb-6 text-2xl md:text-3xl">
              Related summaries
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              {related.map((a) => (
                <ArticleCard key={a.slug} article={toCardData(a)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
