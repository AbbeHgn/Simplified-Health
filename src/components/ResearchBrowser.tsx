"use client";

import { useMemo, useState } from "react";
import type { ArticleCardData } from "@/lib/articles";
import { evidenceLabel, type Evidence } from "@/lib/article-format";
import { topics, type TopicSlug } from "@/content/topics";
import ArticleCard from "./ArticleCard";

type SearchableArticle = ArticleCardData & { searchText: string };

const evidenceOrder: Evidence[] = ["strong", "moderate", "early", "mixed"];

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-4 py-1.5 text-base font-semibold transition ${
        active
          ? "border-button bg-button text-white"
          : "border-line bg-paper text-ink-soft hover:border-ink-faint hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

export default function ResearchBrowser({ articles }: { articles: SearchableArticle[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<TopicSlug | "all">("all");
  const [evidence, setEvidence] = useState<Evidence | "all">("all");

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return articles.filter(
      (a) =>
        (topic === "all" || a.topic === topic) &&
        (evidence === "all" || a.evidence === evidence) &&
        words.every((w) => a.searchText.includes(w)),
    );
  }, [articles, query, topic, evidence]);

  const filtered = query !== "" || topic !== "all" || evidence !== "all";

  return (
    <div>
      <div className="rounded-3xl border border-line bg-paper p-5 md:p-6 mb-8 space-y-4">
        <div>
          <label htmlFor="research-search" className="block font-semibold text-ink mb-1">
            Search the summaries
          </label>
          <input
            id="research-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try protein, caffeine or Mediterranean"
            className="w-full max-w-xl rounded-xl border border-line bg-cream px-4 py-2.5 text-ink placeholder:text-ink-faint"
          />
        </div>
        <div role="group" aria-label="Filter by topic" className="flex flex-wrap gap-2">
          <Chip active={topic === "all"} onClick={() => setTopic("all")}>
            All topics
          </Chip>
          {topics.map((t) => (
            <Chip key={t.slug} active={topic === t.slug} onClick={() => setTopic(t.slug)}>
              <span aria-hidden>{t.emoji}</span> {t.name}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="research-evidence" className="font-semibold text-ink">
            Evidence
          </label>
          <select
            id="research-evidence"
            value={evidence}
            onChange={(e) => setEvidence(e.target.value as Evidence | "all")}
            className="rounded-xl border border-line bg-cream px-3 py-2 text-ink"
          >
            <option value="all">Any strength</option>
            {evidenceOrder.map((e) => (
              <option key={e} value={e}>
                {evidenceLabel[e].label}
              </option>
            ))}
          </select>
          {filtered && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setTopic("all");
                setEvidence("all");
              }}
              className="font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <p className="text-ink-soft mb-5" role="status" aria-live="polite">
        {results.length === 0
          ? "No summaries match."
          : `Showing ${results.length} ${results.length === 1 ? "summary" : "summaries"}${filtered ? ` of ${articles.length}` : ""}, newest first.`}
      </p>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-8 text-center text-ink-soft">
          <p className="mb-1">Nothing matches that yet.</p>
          <p>Try a shorter search or clear the filters. New summaries arrive every day.</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {results.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </div>
      )}
    </div>
  );
}
