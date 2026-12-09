"use client";

import { useMemo, useState } from "react";
import { Search, SearchX, X } from "lucide-react";
import type { ArticleCardData } from "@/lib/articles";
import { evidenceLabel, evidenceOrder, type Evidence } from "@/lib/article-format";
import type { TopicIconName, TopicSlug } from "@/content/topics";
import ArticleCard from "./ArticleCard";
import TopicIcon from "./ui/TopicIcon";

type SearchableArticle = ArticleCardData & { searchText: string };
type BrowserTopic = { slug: TopicSlug; name: string; icon: TopicIconName };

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
      className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-3.5 text-[0.95rem] font-semibold transition-colors ${
        active
          ? "border-primary bg-primary text-on-primary"
          : "border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

export default function ResearchBrowser({
  articles,
  topics,
}: {
  articles: SearchableArticle[];
  /** Only topics that have at least one summary */
  topics: BrowserTopic[];
}) {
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

  // Only offer ratings that some summary actually has.
  const ratings = evidenceOrder.filter((e) => articles.some((a) => a.evidence === e));
  const filtered = query !== "" || topic !== "all" || evidence !== "all";
  const clear = () => {
    setQuery("");
    setTopic("all");
    setEvidence("all");
  };

  return (
    <div>
      <div className="card mb-8 space-y-5 p-5 md:p-6">
        <div>
          <label htmlFor="research-search" className="mb-1.5 block font-semibold text-ink">
            Search the summaries
          </label>
          <div className="relative max-w-xl">
            <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" />
            <input
              id="research-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try protein, caffeine or Mediterranean"
              autoComplete="off"
              className="min-h-12 w-full rounded-lg border border-line-strong bg-canvas pl-11 pr-4 text-ink placeholder:text-ink-faint"
            />
          </div>
        </div>
        <div>
          <p id="topic-filter-label" className="mb-2 text-[0.92rem] font-semibold text-ink-faint">
            Topic
          </p>
          <div role="group" aria-labelledby="topic-filter-label" className="flex flex-wrap gap-2">
            <Chip active={topic === "all"} onClick={() => setTopic("all")}>
              All topics
            </Chip>
            {topics.map((t) => (
              <Chip key={t.slug} active={topic === t.slug} onClick={() => setTopic(t.slug)}>
                <TopicIcon name={t.icon} className="h-4 w-4" />
                {t.name}
              </Chip>
            ))}
          </div>
        </div>
        <div>
          <p id="evidence-filter-label" className="mb-2 text-[0.92rem] font-semibold text-ink-faint">
            Evidence rating
          </p>
          <div role="group" aria-labelledby="evidence-filter-label" className="flex flex-wrap gap-2">
            <Chip active={evidence === "all"} onClick={() => setEvidence("all")}>
              Any rating
            </Chip>
            {ratings.map((e) => (
              <Chip key={e} active={evidence === e} onClick={() => setEvidence(e)}>
                {evidenceLabel[e].short}
              </Chip>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-ink-soft" role="status" aria-live="polite">
          {results.length === 0
            ? "No summaries match."
            : `Showing ${results.length} ${results.length === 1 ? "summary" : "summaries"}${filtered ? ` of ${articles.length}` : ""}, newest first.`}
        </p>
        {filtered && (
          <button type="button" onClick={clear} className="btn btn-quiet">
            <X aria-hidden className="h-4 w-4" />
            Clear filters
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong p-10 text-center">
          <span className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-sunk text-ink-soft">
            <SearchX aria-hidden className="h-6 w-6" />
          </span>
          <p className="mb-1 font-semibold text-ink">Nothing matches that yet</p>
          <p className="mb-5 text-ink-soft">Try a shorter search or clear the filters.</p>
          <button type="button" onClick={clear} className="btn btn-secondary">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {results.map((a) => (
            <ArticleCard key={a.slug} article={a} headingLevel={2} />
          ))}
        </div>
      )}
    </div>
  );
}
