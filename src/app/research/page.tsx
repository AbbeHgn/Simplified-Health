import type { Metadata } from "next";
import { getAllArticles, toCardData } from "@/lib/articles";
import { getTopic } from "@/content/topics";
import { getTerm } from "@/content/glossary";
import ResearchBrowser from "@/components/ResearchBrowser";

export const metadata: Metadata = {
  title: "All research summaries",
  description:
    "Every study we have explained in plain words. Search by keyword, or filter by topic and by how strong the evidence is.",
  alternates: { canonical: "/research" },
};

export default function ResearchPage() {
  const articles = getAllArticles().map((a) => ({
    ...toCardData(a),
    searchText: [
      a.title,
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

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <header className="max-w-3xl mb-10">
        <h1 className="text-4xl mb-4">All research summaries</h1>
        <p className="text-xl text-ink-soft">
          Every study we have explained so far, newest first. Search for a word, or narrow it down by
          topic and by how much the evidence can be trusted.
        </p>
      </header>
      <ResearchBrowser articles={articles} />
    </div>
  );
}
