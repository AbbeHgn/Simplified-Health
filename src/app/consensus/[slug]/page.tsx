import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/ArticleCard";
import PageHeader from "@/components/PageHeader";
import { LastReviewed, PointList, PointText, ReviewBox, Section, SourceList } from "@/components/evidence/parts";
import { getAllArticles, toCardData } from "@/lib/articles";
import { getPublishedConsensus, lastReviewed, NOTHING_PUBLISHED } from "@/lib/evidence-pages";
import { pageMetadata } from "@/lib/metadata";

/* An address that was not built ahead of time waits for its real answer, so an unknown one
   gets a proper "not found" (404) on the very first request and not an empty page shell. */
export const ensureStatic = "navigation";

export function generateStaticParams() {
  const pages = getPublishedConsensus();
  // The build needs one address even while nothing is published. It answers "not found".
  return pages.length === 0 ? [{ slug: NOTHING_PUBLISHED }] : pages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/consensus/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = getPublishedConsensus().find((p) => p.slug === slug);
  if (!page) return {};
  return pageMetadata({
    title: page.title,
    description: page.summary,
    path: `/consensus/${page.slug}`,
    article: { published: page.reviewed?.date ?? page.drafted, modified: lastReviewed(page) ?? page.drafted },
  });
}

export default async function ConsensusPage({ params }: PageProps<"/consensus/[slug]">) {
  const { slug } = await params;
  const page = getPublishedConsensus().find((p) => p.slug === slug);
  if (!page) notFound();
  const related = getAllArticles()
    .filter((a) => page.related.includes(a.slug))
    .map(toCardData);
  const path = `/consensus/${page.slug}`;

  return (
    <>
      <PageHeader
        trail={[
          { name: "Consensus", href: "/consensus" },
          { name: page.title, href: path },
        ]}
        eyebrow="Research consensus"
        title={page.title}
        lead={page.summary}
      >
        <LastReviewed page={page} />
      </PageHeader>
      <div className="container-page py-10 md:py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-14">
          <div className="min-w-0 max-w-[44rem] space-y-10">
            <Section id="overall" title="What the research suggests overall">
              <p className="text-lg text-ink">
                <PointText point={page.overall} sources={page.sources} />
              </p>
            </Section>
            <Section id="strong" title="Where the evidence is strong">
              <PointList points={page.strong} sources={page.sources} />
            </Section>
            <Section id="uncertain" title="Where uncertainty remains">
              <PointList points={page.uncertain} sources={page.sources} />
            </Section>
            <Section id="disagree" title="Where studies disagree">
              {page.disagree.length > 0 ? (
                <PointList points={page.disagree} sources={page.sources} />
              ) : (
                <p className="text-ink-soft">
                  The sources listed on this page do not contradict each other. That is a statement about these
                  sources, not about all research on the question.
                </p>
              )}
            </Section>
            <Section id="practical" title="What this means in practice">
              <PointList points={page.practical} sources={page.sources} />
            </Section>
            <Section id="exceptions" title="Who this may not fit">
              <PointList points={page.exceptions} sources={page.sources} />
            </Section>
            <Section id="sources" title="Sources">
              <SourceList sources={page.sources} />
            </Section>
            <p className="text-sm text-ink-faint">
              This page is general information built from published research. It is not medical advice and it does not
              know your health history.
            </p>
          </div>
          <div className="lg:pt-1">
            <ReviewBox page={page} path={path} />
          </div>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-h" className="mt-14">
            <h2 id="related-h" className="mb-5 text-2xl">
              Our summaries of the studies behind this page
            </h2>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {related.map((a) => (
                <ArticleCard key={a.slug} article={a} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
