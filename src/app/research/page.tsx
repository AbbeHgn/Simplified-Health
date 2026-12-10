import type { Metadata } from "next";
import { getActiveTopics, getAllArticles, toCardData } from "@/lib/articles";
import { getTopic } from "@/content/topics";
import { getTerm } from "@/content/glossary";
import PageHeader from "@/components/PageHeader";
import ResearchBrowser from "@/components/ResearchBrowser";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "All research summaries",
  description:
    "Every study we have explained in plain words. Search by keyword, or filter by topic, evidence rating, kind of study and year.",
  path: "/research",
});

export default function ResearchPage() {
  const articles = getAllArticles().map((a) => ({
    ...toCardData(a),
    searchText: [
      a.title,
      a.finding ?? "",
      a.summary,
      a.studyType,
      a.source.journal,
      getTopic(a.topic)?.name ?? "",
      ...a.takeaways,
      ...a.terms.map((t) => getTerm(t)?.term ?? t),
    ]
      .join(" ")
      .toLowerCase(),
  }));

  // "Last 2 years" is counted from the newest summary, so the page does not depend on the day it is built.
  const thisYear = Math.max(...articles.map((a) => Number(a.date.slice(0, 4))));

  const topics = getActiveTopics().map((t) => ({ slug: t.slug, name: t.name, icon: t.icon }));

  return (
    <>
      <PageHeader
        trail={[{ name: "Research", href: "/research" }]}
        eyebrow={`${articles.length} summaries`}
        title="All research summaries"
        lead="Every study we have explained so far. Search for a word, or narrow it down by topic, by how strong the evidence is, by the kind of study and by how recent it is. A filtered view has its own address, so you can save or share it."
      />
      <div className="container-page py-10 md:py-12">
        <noscript>
          <p className="mb-6 max-w-2xl rounded-lg bg-warn-bg p-4 text-warn">
            Search and filters need JavaScript, which is switched off in your browser. Every summary is still
            listed below.
          </p>
        </noscript>
        <ResearchBrowser articles={articles} topics={topics} thisYear={thisYear} />
      </div>
    </>
  );
}
