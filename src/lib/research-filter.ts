import { evidenceOrder, type Evidence } from "./article-format";

/**
 * Search, filters and sorting for the research library.
 *
 * Everything here is plain data in, plain data out, so the same rules run in
 * the browser and in the tests. The filters live in the page address
 * (?q=protein&evidence=strong), which makes a filtered view a link that can be
 * shared or bookmarked.
 */

/** A broad family of study design, worked out from the summary's own description of the study. */
export type StudyKind = "review" | "trial" | "observational" | "other";

export const studyKindOrder: StudyKind[] = ["review", "trial", "observational", "other"];

export const studyKindLabel: Record<StudyKind, { name: string; hint: string }> = {
  review: { name: "Reviews of many studies", hint: "Systematic reviews and meta-analyses, which pool earlier studies" },
  trial: { name: "Trials", hint: "Experiments where people are given something to do or take" },
  observational: { name: "Observational studies", hint: "Studies that follow people without changing what they do" },
  other: { name: "Other designs", hint: "Anything that is none of the above" },
};

/**
 * Reviews are checked first: "Meta-analysis of 95 observational studies" is a
 * review, although it mentions observational studies.
 */
export function studyKindOf(studyType: string): StudyKind {
  if (/meta-?analys|systematic review|\breview\b|pooled analysis/i.test(studyType)) return "review";
  if (/randomi[sz]|\btrial\b|placebo|crossover|cross-over|controlled (study|experiment)/i.test(studyType)) return "trial";
  if (/observational|cohort|cross-sectional|case-control|longitudinal|survey|registry/i.test(studyType)) return "observational";
  return "other";
}

/** How long ago the study itself was published. */
export type StudyAge = "2y" | "5y" | "older";

export const studyAgeOrder: StudyAge[] = ["2y", "5y", "older"];

export const studyAgeLabel: Record<StudyAge, string> = {
  "2y": "Last 2 years",
  "5y": "Last 5 years",
  older: "More than 5 years ago",
};

/**
 * "Last 2 years" in 2026 means studies from 2025 and 2026. Only the year of a
 * study is known, so the ranges count calendar years.
 */
export function matchesAge(sourceYear: number, age: StudyAge, thisYear: number): boolean {
  if (age === "2y") return sourceYear >= thisYear - 1;
  if (age === "5y") return sourceYear >= thisYear - 4;
  return sourceYear < thisYear - 4;
}

export type SortOrder = "newest" | "relevance" | "shortest";

export const sortLabel: Record<SortOrder, string> = {
  newest: "Newest first",
  relevance: "Best match",
  shortest: "Shortest read first",
};

export type Filters = {
  query: string;
  topic: string | null;
  evidence: Evidence | null;
  kind: StudyKind | null;
  age: StudyAge | null;
  /** Null means "decide for me": best match while there are search words, otherwise newest first. */
  sort: SortOrder | null;
};

export const noFilters: Filters = { query: "", topic: null, evidence: null, kind: null, age: null, sort: null };

/** What the library needs to know about one summary. */
export type LibraryItem = {
  slug: string;
  title: string;
  summary: string;
  topic: string;
  /** ISO date the summary was published on this site */
  date: string;
  evidence: Evidence;
  studyType: string;
  readingMinutes: number;
  sourceYear: number;
  /** Everything else worth searching, lower case */
  searchText: string;
};

const MAX_QUERY_LENGTH = 80;

function oneOf<T extends string>(value: string | null, allowed: readonly T[]): T | null {
  return value !== null && (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

/**
 * Reads filters from the part of an address after the question mark. Anything
 * it does not recognise is ignored, so a mistyped or outdated link still shows
 * the library instead of an error.
 */
export function parseFilters(search: string, topics: readonly string[]): Filters {
  const params = new URLSearchParams(search);
  return {
    query: (params.get("q") ?? "").replace(/\s+/g, " ").trimStart().slice(0, MAX_QUERY_LENGTH),
    topic: oneOf(params.get("topic"), topics),
    evidence: oneOf(params.get("evidence"), evidenceOrder),
    kind: oneOf(params.get("type"), studyKindOrder),
    age: oneOf(params.get("published"), studyAgeOrder),
    sort: oneOf(params.get("sort"), ["newest", "relevance", "shortest"] as const),
  };
}

/** The reverse of parseFilters. Returns "" when nothing is filtered, otherwise "?q=...". */
export function serialiseFilters(filters: Filters): string {
  const params = new URLSearchParams();
  const query = filters.query.trim();
  if (query) params.set("q", query);
  if (filters.topic) params.set("topic", filters.topic);
  if (filters.evidence) params.set("evidence", filters.evidence);
  if (filters.kind) params.set("type", filters.kind);
  if (filters.age) params.set("published", filters.age);
  if (filters.sort) params.set("sort", filters.sort);
  const text = params.toString();
  return text ? `?${text}` : "";
}

export function sameFilters(a: Filters, b: Filters): boolean {
  return (
    a.query === b.query &&
    a.topic === b.topic &&
    a.evidence === b.evidence &&
    a.kind === b.kind &&
    a.age === b.age &&
    a.sort === b.sort
  );
}

export function isFiltered(filters: Filters): boolean {
  return (
    filters.query.trim() !== "" ||
    filters.topic !== null ||
    filters.evidence !== null ||
    filters.kind !== null ||
    filters.age !== null
  );
}

export function searchWords(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean);
}

/** The order that is really used: an explicit choice wins, "best match" needs search words. */
export function effectiveSort(filters: Filters): SortOrder {
  const hasWords = searchWords(filters.query).length > 0;
  if (filters.sort === "relevance" && !hasWords) return "newest";
  return filters.sort ?? (hasWords ? "relevance" : "newest");
}

/**
 * How well a summary matches the search words, or 0 when a word is missing.
 * A word in the headline counts most, then the short summary, then the rest.
 */
export function relevance(item: LibraryItem, words: string[]): number {
  if (words.length === 0) return 1;
  const title = item.title.toLowerCase();
  const summary = item.summary.toLowerCase();
  let score = 0;
  for (const word of words) {
    const inTitle = title.includes(word);
    const inSummary = summary.includes(word);
    if (!inTitle && !inSummary && !item.searchText.includes(word)) return 0;
    score += inTitle ? 6 : inSummary ? 3 : 1;
  }
  return score;
}

type Facet = "topic" | "evidence" | "kind" | "age";

function passes(item: LibraryItem, filters: Filters, thisYear: number, skip?: Facet): boolean {
  return (
    (skip === "topic" || filters.topic === null || item.topic === filters.topic) &&
    (skip === "evidence" || filters.evidence === null || item.evidence === filters.evidence) &&
    (skip === "kind" || filters.kind === null || studyKindOf(item.studyType) === filters.kind) &&
    (skip === "age" || filters.age === null || matchesAge(item.sourceYear, filters.age, thisYear))
  );
}

const byNewest = (a: LibraryItem, b: LibraryItem) =>
  a.date < b.date ? 1 : a.date > b.date ? -1 : b.sourceYear - a.sourceYear || a.title.localeCompare(b.title);

/** The summaries that match, in the order asked for. */
export function filterAndSort<T extends LibraryItem>(items: readonly T[], filters: Filters, thisYear: number): T[] {
  const words = searchWords(filters.query);
  const scored = items
    .map((item) => ({ item, score: relevance(item, words) }))
    .filter(({ item, score }) => score > 0 && passes(item, filters, thisYear));
  const order = effectiveSort(filters);
  scored.sort((a, b) => {
    if (order === "relevance" && a.score !== b.score) return b.score - a.score;
    if (order === "shortest" && a.item.readingMinutes !== b.item.readingMinutes) {
      return a.item.readingMinutes - b.item.readingMinutes;
    }
    return byNewest(a.item, b.item);
  });
  return scored.map(({ item }) => item);
}

export type FacetCounts = {
  topic: Record<string, number>;
  evidence: Record<string, number>;
  kind: Record<string, number>;
  age: Record<string, number>;
  /** How many summaries match when that one filter is switched off */
  without: Record<Facet, number>;
};

/**
 * For every choice in every filter: how many summaries it would show, given
 * the search words and the other filters. This is what lets each button say
 * its number before it is pressed, and never lead to an empty page by surprise.
 */
export function facetCounts(items: readonly LibraryItem[], filters: Filters, thisYear: number): FacetCounts {
  const words = searchWords(filters.query);
  const matching = items.filter((item) => relevance(item, words) > 0);
  const counts: FacetCounts = {
    topic: {},
    evidence: {},
    kind: {},
    age: {},
    without: { topic: 0, evidence: 0, kind: 0, age: 0 },
  };
  const add = (bucket: Record<string, number>, key: string) => {
    bucket[key] = (bucket[key] ?? 0) + 1;
  };
  for (const item of matching) {
    if (passes(item, filters, thisYear, "topic")) {
      counts.without.topic += 1;
      add(counts.topic, item.topic);
    }
    if (passes(item, filters, thisYear, "evidence")) {
      counts.without.evidence += 1;
      add(counts.evidence, item.evidence);
    }
    if (passes(item, filters, thisYear, "kind")) {
      counts.without.kind += 1;
      add(counts.kind, studyKindOf(item.studyType));
    }
    if (passes(item, filters, thisYear, "age")) {
      counts.without.age += 1;
      for (const age of studyAgeOrder) if (matchesAge(item.sourceYear, age, thisYear)) add(counts.age, age);
    }
  }
  return counts;
}

export type Suggestion = { label: string; filters: Filters; count: number };

/**
 * When nothing matches: the single changes that would show something, most
 * results first. Used to offer a way out instead of a dead end.
 */
export function suggestions(
  items: readonly LibraryItem[],
  filters: Filters,
  thisYear: number,
  names: { topic: (slug: string) => string; evidence: (e: Evidence) => string },
): Suggestion[] {
  const tries: { label: string; filters: Filters }[] = [];
  if (filters.topic) tries.push({ label: `Look in all topics, not only ${names.topic(filters.topic)}`, filters: { ...filters, topic: null } });
  if (filters.evidence) {
    tries.push({ label: `Allow any evidence rating, not only "${names.evidence(filters.evidence)}"`, filters: { ...filters, evidence: null } });
  }
  if (filters.kind) tries.push({ label: `Allow any kind of study, not only ${studyKindLabel[filters.kind].name.toLowerCase()}`, filters: { ...filters, kind: null } });
  if (filters.age) tries.push({ label: "Allow studies from any year", filters: { ...filters, age: null } });
  if (filters.query.trim()) tries.push({ label: `Drop the search for "${filters.query.trim()}"`, filters: { ...filters, query: "" } });
  return tries
    .map((t) => ({ ...t, count: filterAndSort(items, t.filters, thisYear).length }))
    .filter((t) => t.count > 0)
    .sort((a, b) => b.count - a.count);
}
