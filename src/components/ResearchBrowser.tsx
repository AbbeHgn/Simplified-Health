"use client";

import { Suspense, useEffect, useId, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Link2, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import type { ArticleCardData } from "@/lib/articles";
import { evidenceLabel, evidenceOrder, type Evidence } from "@/lib/article-format";
import {
  effectiveSort,
  facetCounts,
  filterAndSort,
  isFiltered,
  noFilters,
  searchWords,
  serialiseFilters,
  sortLabel,
  studyAgeLabel,
  studyAgeOrder,
  studyKindLabel,
  studyKindOf,
  studyKindOrder,
  suggestions,
  type Filters,
  type SortOrder,
} from "@/lib/research-filter";
import type { TopicIconName, TopicSlug } from "@/content/topics";
import ArticleCard from "./ArticleCard";
import TopicIcon from "./ui/TopicIcon";
import { useLibraryFilters } from "./research/useLibraryFilters";

type SearchableArticle = ArticleCardData & { searchText: string };
type BrowserTopic = { slug: TopicSlug; name: string; icon: TopicIconName };

const PATH = "/research";
/** How many summaries are shown before "Show more". Keeps the page light once the library is large. */
const PAGE_SIZE = 24;

function Chip({
  active,
  count,
  onClick,
  title,
  children,
}: {
  active: boolean;
  /** How many summaries this choice would show. Left out for the "all" choices. */
  count?: number;
  onClick: () => void;
  title?: string;
  children: React.ReactNode;
}) {
  const empty = count === 0 && !active;
  return (
    <button
      type="button"
      onClick={empty ? undefined : onClick}
      aria-pressed={active}
      aria-disabled={empty || undefined}
      title={title}
      className={`inline-flex min-h-11 items-center gap-2 rounded-md border px-3.5 text-[0.95rem] font-semibold transition-colors ${
        active
          ? "border-primary bg-primary text-on-primary"
          : empty
            ? "cursor-not-allowed border-line bg-surface text-ink-faint opacity-60"
            : "border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink"
      }`}
    >
      {children}
      {count !== undefined && (
        <span className={`text-[0.85rem] font-normal tabular-nums ${active ? "text-on-primary" : "text-ink-faint"}`}>
          <span className="sr-only">, </span>
          {count}
          <span className="sr-only"> {count === 1 ? "summary" : "summaries"}</span>
        </span>
      )}
    </button>
  );
}

const noSubscription = () => () => {};

/** False on the server and for the first render in the browser, true once the page is interactive. */
function useInteractive(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
}

function ChipGroup({ label, children }: { label: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <div>
      <p id={id} className="mb-2 text-[0.92rem] font-semibold text-ink-faint">
        {label}
      </p>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-2">
        {children}
      </div>
    </div>
  );
}

/**
 * Notices when a link changes the filters while the page stays open, for
 * example the "Research" link in the header. It shows nothing.
 */
function AddressWatcher({ onChange }: { onChange: () => void }) {
  const params = useSearchParams();
  useEffect(() => {
    onChange();
  }, [params, onChange]);
  return null;
}

function CopyLink() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // No clipboard access (an old browser or a blocked permission). The address bar still holds the link.
      setCopied(false);
    }
  };
  return (
    <button type="button" onClick={copy} className="btn btn-quiet">
      {copied ? <Check aria-hidden className="h-4 w-4" /> : <Link2 aria-hidden className="h-4 w-4" />}
      <span aria-live="polite">{copied ? "Link copied" : "Copy link to this view"}</span>
    </button>
  );
}

export default function ResearchBrowser({
  articles,
  topics,
  thisYear,
}: {
  articles: SearchableArticle[];
  /** Only topics that have at least one summary */
  topics: BrowserTopic[];
  /** The year "last 2 years" is counted from: the year of the newest summary */
  thisYear: number;
}) {
  const topicSlugs = useMemo(() => topics.map((t) => t.slug), [topics]);
  const { filters, setFilters, sync } = useLibraryFilters(topicSlugs, PATH);
  const [panelOpen, setPanelOpen] = useState(false);
  const [more, setMore] = useState({ view: "", pages: 0 });
  const interactive = useInteractive();
  const sortId = useId();
  const panelId = useId();

  const results = useMemo(() => filterAndSort(articles, filters, thisYear), [articles, filters, thisYear]);
  const counts = useMemo(() => facetCounts(articles, filters, thisYear), [articles, filters, thisYear]);

  const topicName = (slug: string) => topics.find((t) => t.slug === slug)?.name ?? slug;
  const filtered = isFiltered(filters);
  const hasWords = searchWords(filters.query).length > 0;
  const order = effectiveSort(filters);
  const update = (change: Partial<Filters>) => setFilters({ ...filters, ...change });
  const clear = () => setFilters(noFilters);

  // Only offer choices that some summary in the library has at all.
  const ratings = evidenceOrder.filter((e) => articles.some((a) => a.evidence === e));
  const activeChoices = [filters.topic, filters.evidence, filters.kind, filters.age].filter(Boolean).length;

  // "Show more" starts over whenever the view changes.
  const view = serialiseFilters(filters);
  const shown = PAGE_SIZE * (1 + (more.view === view ? more.pages : 0));
  // Without JavaScript there is no "Show more" button to press, so the page as sent lists everything.
  const visible = interactive ? results.slice(0, shown) : results;

  const ways =
    results.length === 0
      ? suggestions(articles, filters, thisYear, { topic: topicName, evidence: (e: Evidence) => evidenceLabel[e].short })
      : [];

  return (
    <div>
      <Suspense fallback={null}>
        <AddressWatcher onChange={sync} />
      </Suspense>

      <div className="card mb-8 space-y-5 p-5 md:p-6">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-0 flex-1 basis-72">
            <label htmlFor="research-search" className="mb-1.5 block font-semibold text-ink">
              Search the summaries
            </label>
            <div className="relative max-w-xl">
              <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" />
              <input
                id="research-search"
                type="search"
                value={filters.query}
                onChange={(e) => update({ query: e.target.value.slice(0, 80) })}
                placeholder="Try protein, caffeine or Mediterranean"
                autoComplete="off"
                maxLength={80}
                className="min-h-12 w-full rounded-lg border border-line-strong bg-canvas pl-11 pr-4 text-ink placeholder:text-ink-faint"
              />
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary md:hidden"
            aria-expanded={panelOpen}
            aria-controls={panelId}
            onClick={() => setPanelOpen((open) => !open)}
          >
            <SlidersHorizontal aria-hidden className="h-4 w-4" />
            Filters{activeChoices > 0 ? ` (${activeChoices} on)` : ""}
          </button>
        </div>

        <div id={panelId} className={`space-y-5 ${panelOpen ? "" : "hidden md:block"}`}>
          <ChipGroup label="Topic">
            <Chip active={filters.topic === null} onClick={() => update({ topic: null })}>
              All topics
            </Chip>
            {topics.map((t) => (
              <Chip
                key={t.slug}
                active={filters.topic === t.slug}
                count={counts.topic[t.slug] ?? 0}
                onClick={() => update({ topic: filters.topic === t.slug ? null : t.slug })}
              >
                <TopicIcon name={t.icon} className="h-4 w-4" />
                {t.name}
              </Chip>
            ))}
          </ChipGroup>

          <ChipGroup label="Evidence rating">
            <Chip active={filters.evidence === null} onClick={() => update({ evidence: null })}>
              Any rating
            </Chip>
            {ratings.map((e) => (
              <Chip
                key={e}
                active={filters.evidence === e}
                count={counts.evidence[e] ?? 0}
                onClick={() => update({ evidence: filters.evidence === e ? null : e })}
              >
                {evidenceLabel[e].short}
              </Chip>
            ))}
          </ChipGroup>

          <ChipGroup label="Kind of study">
            <Chip active={filters.kind === null} onClick={() => update({ kind: null })}>
              Any kind
            </Chip>
            {studyKindOrder
              .filter((k) => articles.some((a) => studyKindOf(a.studyType) === k))
              .map((k) => (
                <Chip
                  key={k}
                  active={filters.kind === k}
                  count={counts.kind[k] ?? 0}
                  title={studyKindLabel[k].hint}
                  onClick={() => update({ kind: filters.kind === k ? null : k })}
                >
                  {studyKindLabel[k].name}
                </Chip>
              ))}
          </ChipGroup>

          <ChipGroup label="Study published">
            <Chip active={filters.age === null} onClick={() => update({ age: null })}>
              Any year
            </Chip>
            {studyAgeOrder.map((age) => (
              <Chip
                key={age}
                active={filters.age === age}
                count={counts.age[age] ?? 0}
                onClick={() => update({ age: filters.age === age ? null : age })}
              >
                {studyAgeLabel[age]}
              </Chip>
            ))}
          </ChipGroup>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <p className="mr-auto text-ink-soft" role="status" aria-live="polite">
          {results.length === 0
            ? "No summaries match."
            : `${results.length} ${results.length === 1 ? "summary" : "summaries"}${filtered ? ` of ${articles.length}` : ""}, ${sortLabel[order].toLowerCase()}.`}
        </p>
        {filtered && results.length > 0 && <CopyLink />}
        {filtered && (
          <button type="button" onClick={clear} className="btn btn-quiet">
            <X aria-hidden className="h-4 w-4" />
            Clear filters
          </button>
        )}
        <div className={`min-w-0 max-w-full items-center gap-2 ${results.length === 0 ? "hidden" : "flex"}`}>
          <label htmlFor={sortId} className="text-[0.92rem] font-semibold text-ink-faint">
            Sort
          </label>
          <select
            id={sortId}
            value={order}
            onChange={(e) => update({ sort: e.target.value as SortOrder })}
            className="min-h-11 min-w-0 max-w-full rounded-md border border-line-strong bg-surface px-3 text-[0.95rem] font-semibold text-ink"
          >
            <option value="newest">{sortLabel.newest}</option>
            <option value="relevance" disabled={!hasWords}>
              {sortLabel.relevance}
              {hasWords ? "" : " (search first)"}
            </option>
            <option value="shortest">{sortLabel.shortest}</option>
          </select>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line-strong p-8 text-center md:p-10">
          <span className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-sunk text-ink-soft">
            <SearchX aria-hidden className="h-6 w-6" />
          </span>
          <h2 className="mb-1 text-xl">No summary matches all of that yet</h2>
          {ways.length > 0 ? (
            <>
              <p className="mb-5 text-ink-soft">One change would show something:</p>
              <ul className="mx-auto mb-5 flex max-w-xl flex-col gap-2">
                {ways.map((way) => (
                  <li key={way.label}>
                    <button
                      type="button"
                      onClick={() => setFilters(way.filters)}
                      className="btn btn-secondary h-auto min-h-11 w-full justify-between gap-3 whitespace-normal py-2 text-left"
                    >
                      <span>{way.label}</span>
                      <span className="shrink-0 font-normal tabular-nums text-ink-soft">
                        {way.count} {way.count === 1 ? "summary" : "summaries"}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mb-5 text-ink-soft">
              We only publish a summary once a study has been read and checked, so the library grows slowly. Try a
              shorter or more general word.
            </p>
          )}
          <button type="button" onClick={clear} className="btn btn-quiet">
            <X aria-hidden className="h-4 w-4" />
            Clear everything and show all {articles.length}
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((a) => (
              <ArticleCard key={a.slug} article={a} headingLevel={2} />
            ))}
          </div>
          {results.length > visible.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setMore({ view, pages: (more.view === view ? more.pages : 0) + 1 })}
              >
                Show {Math.min(PAGE_SIZE, results.length - visible.length)} more
                <span className="font-normal text-ink-soft">
                  ({visible.length} of {results.length} shown)
                </span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
