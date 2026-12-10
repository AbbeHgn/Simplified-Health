/**
 * The rules behind the research library: which summaries a search and a set of
 * filters show, in which order, what each filter button counts, and how a
 * filtered view is written into and read back from the page address.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { getAllArticles } from "../src/lib/articles";
import {
  effectiveSort,
  facetCounts,
  filterAndSort,
  isFiltered,
  matchesAge,
  noFilters,
  parseFilters,
  relevance,
  serialiseFilters,
  studyKindOf,
  studyKindOrder,
  suggestions,
  type Filters,
  type LibraryItem,
} from "../src/lib/research-filter";

function item(over: Partial<LibraryItem> & { slug: string }): LibraryItem {
  return {
    title: "Does protein help muscles grow?",
    summary: "A pooled look at trials of extra protein.",
    topic: "muscle-growth",
    date: "2026-12-07",
    evidence: "strong",
    studyType: "Systematic review and meta-analysis of 49 randomised trials",
    readingMinutes: 5,
    sourceYear: 2018,
    searchText: "does protein help muscles grow? a pooled look at trials of extra protein. creatine",
    ...over,
  };
}

const library: LibraryItem[] = [
  item({ slug: "protein" }),
  item({
    slug: "caffeine",
    title: "How late can you drink coffee?",
    summary: "Caffeine six hours before bed still cut sleep.",
    topic: "sleep",
    date: "2026-12-08",
    evidence: "moderate",
    studyType: "Placebo-controlled study of caffeine timing",
    readingMinutes: 3,
    sourceYear: 2013,
    searchText: "how late can you drink coffee? caffeine six hours before bed still cut sleep. protein shake",
  }),
  item({
    slug: "steps",
    title: "How many steps a day?",
    summary: "More daily steps went with a lower risk of dying.",
    topic: "longevity",
    date: "2026-12-09",
    evidence: "moderate",
    studyType: "Observational cohort study, 923 people",
    readingMinutes: 4,
    sourceYear: 2026,
    searchText: "how many steps a day? more daily steps went with a lower risk of dying. walking",
  }),
  item({
    slug: "apps",
    title: "Can apps change eating habits?",
    summary: "Digital programmes helped a little.",
    topic: "fat-loss",
    date: "2026-12-09",
    evidence: "limited",
    studyType: "Systematic review of 26 publications",
    readingMinutes: 6,
    sourceYear: 2025,
    searchText: "can apps change eating habits? digital programmes helped a little. protein",
  }),
];
const topics = ["muscle-growth", "sleep", "longevity", "fat-loss"];
const YEAR = 2026;
const slugs = (filters: Partial<Filters>) => filterAndSort(library, { ...noFilters, ...filters }, YEAR).map((a) => a.slug);

test("study descriptions are sorted into the right family", () => {
  assert.equal(studyKindOf("Meta-analysis of 95 observational studies"), "review", "a review of observational studies is a review");
  assert.equal(studyKindOf("Systematic review of 43 studies (no pooled analysis)"), "review");
  assert.equal(studyKindOf("Randomised crossover trial, 13 people, one night per condition"), "trial");
  assert.equal(studyKindOf("Large trial with some randomisation problems, 7,447 people, about 5 years"), "trial");
  assert.equal(studyKindOf("Placebo-controlled study of caffeine timing, sleep measured at home"), "trial");
  assert.equal(studyKindOf("Observational cohort study, 923 people, about 4.5 years"), "observational");
  assert.equal(studyKindOf("Laboratory study of muscle cells"), "other");
});

test("every published summary falls into a named family of study, not 'other'", () => {
  for (const article of getAllArticles()) {
    const kind = studyKindOf(article.studyType);
    assert.ok(studyKindOrder.includes(kind));
    assert.notEqual(kind, "other", `${article.slug}: "${article.studyType}" was not recognised`);
  }
});

test("year ranges count calendar years and do not overlap with 'older'", () => {
  assert.equal(matchesAge(2026, "2y", 2026), true);
  assert.equal(matchesAge(2025, "2y", 2026), true);
  assert.equal(matchesAge(2024, "2y", 2026), false);
  assert.equal(matchesAge(2022, "5y", 2026), true);
  assert.equal(matchesAge(2021, "5y", 2026), false);
  assert.equal(matchesAge(2021, "older", 2026), true);
  assert.equal(matchesAge(2022, "older", 2026), false);
});

test("with no filters every summary is shown, newest first", () => {
  assert.deepEqual(slugs({}), ["steps", "apps", "caffeine", "protein"]);
  assert.equal(isFiltered(noFilters), false);
});

test("every search word must be found, and a match in the headline ranks first", () => {
  // "protein" is in the headline of one, and only in the extra text of two others.
  assert.deepEqual(slugs({ query: "protein" }), ["protein", "apps", "caffeine"]);
  assert.deepEqual(slugs({ query: "protein shake" }), ["caffeine"]);
  assert.deepEqual(slugs({ query: "PROTEIN  " }), ["protein", "apps", "caffeine"], "case and stray spaces do not matter");
  assert.deepEqual(slugs({ query: "zebra" }), []);
  assert.equal(relevance(library[0], ["protein"]), 6);
  assert.equal(relevance(library[1], ["protein"]), 1);
  assert.equal(relevance(library[1], ["protein", "zebra"]), 0);
});

test("filters combine", () => {
  assert.deepEqual(slugs({ evidence: "moderate" }), ["steps", "caffeine"]);
  assert.deepEqual(slugs({ evidence: "moderate", topic: "sleep" }), ["caffeine"]);
  assert.deepEqual(slugs({ kind: "review" }), ["apps", "protein"]);
  assert.deepEqual(slugs({ kind: "observational" }), ["steps"]);
  assert.deepEqual(slugs({ age: "2y" }), ["steps", "apps"]);
  assert.deepEqual(slugs({ age: "older" }), ["caffeine", "protein"]);
  assert.deepEqual(slugs({ kind: "review", age: "2y", query: "protein" }), ["apps"]);
});

test("sorting: the chosen order wins, and 'best match' needs search words", () => {
  assert.deepEqual(slugs({ sort: "shortest" }), ["caffeine", "steps", "protein", "apps"]);
  assert.deepEqual(slugs({ query: "protein", sort: "newest" }), ["apps", "caffeine", "protein"]);
  assert.equal(effectiveSort({ ...noFilters, query: "protein" }), "relevance");
  assert.equal(effectiveSort(noFilters), "newest");
  assert.equal(effectiveSort({ ...noFilters, sort: "relevance" }), "newest", "nothing to match against");
  assert.equal(effectiveSort({ ...noFilters, query: "protein", sort: "shortest" }), "shortest");
});

test("each filter button counts what it would show, given the other filters", () => {
  const counts = facetCounts(library, { ...noFilters, evidence: "moderate" }, YEAR);
  // The topic buttons count only "moderate" summaries.
  assert.deepEqual(counts.topic, { sleep: 1, longevity: 1 });
  // The rating buttons ignore the rating that is already chosen, so they show what switching would give.
  assert.deepEqual(counts.evidence, { strong: 1, moderate: 2, limited: 1 });
  assert.deepEqual(counts.kind, { trial: 1, observational: 1 });
  assert.deepEqual(counts.age, { "2y": 1, "5y": 1, older: 1 });

  const searched = facetCounts(library, { ...noFilters, query: "steps" }, YEAR);
  assert.deepEqual(searched.topic, { longevity: 1 });

  // A count is never a promise the list does not keep.
  for (const topic of topics) {
    for (const evidence of ["strong", "moderate", "limited"] as const) {
      const base = { ...noFilters, evidence };
      const promised = facetCounts(library, base, YEAR).topic[topic] ?? 0;
      assert.equal(filterAndSort(library, { ...base, topic }, YEAR).length, promised);
    }
  }
});

test("a filtered view survives the trip through the page address", () => {
  const filters: Filters = { query: "protein shake", topic: "sleep", evidence: "moderate", kind: "trial", age: "older", sort: "shortest" };
  const address = serialiseFilters(filters);
  assert.equal(address, "?q=protein+shake&topic=sleep&evidence=moderate&type=trial&published=older&sort=shortest");
  assert.deepEqual(parseFilters(address, topics), filters);
  assert.equal(serialiseFilters(noFilters), "");
  assert.deepEqual(parseFilters("", topics), noFilters);
});

test("a mistyped or hostile address is ignored instead of breaking the page", () => {
  const parsed = parseFilters("?topic=nope&evidence=amazing&type=x&published=1y&sort=popular&other=1", topics);
  assert.deepEqual(parsed, noFilters);
  const long = parseFilters(`?q=${"a".repeat(500)}`, topics);
  assert.equal(long.query.length, 80);
  const script = parseFilters("?q=%3Cscript%3Ealert(1)%3C%2Fscript%3E", topics);
  assert.equal(script.query, "<script>alert(1)</script>", "kept as plain text; the page shows it as text, never as markup");
  assert.deepEqual(filterAndSort(library, script, YEAR), []);
});

test("when nothing matches, the ways out are real and say how many summaries they show", () => {
  const stuck: Filters = { ...noFilters, topic: "sleep", evidence: "strong" };
  assert.deepEqual(filterAndSort(library, stuck, YEAR), []);
  const ways = suggestions(library, stuck, YEAR, { topic: (s) => s, evidence: (e) => e });
  assert.equal(ways.length, 2);
  for (const way of ways) {
    assert.equal(filterAndSort(library, way.filters, YEAR).length, way.count);
    assert.ok(way.count > 0);
  }
  // A search for a word no summary has: the only way out is to drop the search.
  const noWord = suggestions(library, { ...noFilters, query: "zebra" }, YEAR, { topic: (s) => s, evidence: (e) => e });
  assert.equal(noWord.length, 1);
  assert.equal(noWord[0].count, library.length);
});
