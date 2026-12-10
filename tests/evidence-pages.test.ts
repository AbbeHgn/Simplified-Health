import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import {
  checkPage,
  citedPoints,
  getPublishedConsensus,
  getPublishedMyths,
  knownReviewers,
  lastReviewed,
  loadPages,
  parsePage,
  verdicts,
} from "../src/lib/evidence-pages";
import { site } from "../src/lib/site";

const articles = ["a-real-summary"];

const consensus = (extra = "", sources = "") => `---
title: "How much sleep do adults need?"
summary: "A short summary."
drafted: "2026-01-10"
overall: { text: "Overall.", sources: [rev1, guide1] }
strong:
  - { text: "Strong point.", sources: [rev1] }
uncertain:
  - { text: "Open question.", sources: [rev1] }
practical:
  - { text: "What to do.", sources: [guide1] }
exceptions:
  - { text: "Shift workers.", sources: [guide1] }
sources:
  - { id: rev1, kind: meta-analysis, citation: "Author A, Author B. A pooled analysis of sleep. Journal. 2020.", url: "https://example.org/a", checked: "2026-01-09", read: "The abstract." }
  - { id: guide1, kind: guideline, citation: "An agency. Sleep guideline for adults. 2021.", url: "https://example.org/b", checked: "2026-01-09", read: "The summary page." }
${sources}related: [a-real-summary]
${extra}---
`;

const myth = (extra = "") => `---
title: "Does soreness mean growth?"
summary: "A short summary."
verdict: partially-true
drafted: "2026-01-10"
answer: { text: "Sometimes.", sources: [rev1] }
evidence:
  - { text: "A finding.", sources: [rev1] }
limits:
  - "Small studies."
sources:
  - { id: rev1, kind: systematic-review, citation: "Author A, Author B. A review of soreness. Journal. 2020.", url: "https://example.org/a", checked: "2026-01-09", read: "The abstract." }
${extra}---
`;

const check = (kind: "consensus" | "myth", raw: string, slug = "a-page") => checkPage(parsePage(kind, slug, raw), articles);

test("a complete consensus draft breaks no rule, and is still a draft", () => {
  const page = parsePage("consensus", "sleep-need", consensus());
  assert.deepEqual(checkPage(page, articles), []);
  assert.equal(page.reviewed, undefined);
  assert.equal(lastReviewed(page), undefined);
  assert.equal(citedPoints(page).length, 5);
});

test("a complete myth draft breaks no rule", () => {
  assert.deepEqual(check("myth", myth()), []);
});

test("a statement without a source, or with an unknown source, is refused", () => {
  const noSource = consensus().replace('{ text: "Strong point.", sources: [rev1] }', '{ text: "Strong point.", sources: [] }');
  assert.ok(check("consensus", noSource).some((p) => /strong 1: names no source/.test(p)));
  const plainString = consensus().replace('{ text: "Strong point.", sources: [rev1] }', '"Strong point."');
  assert.ok(check("consensus", plainString).some((p) => /strong 1: names no source/.test(p)));
  const unknown = myth().replace("answer: { text: \"Sometimes.\", sources: [rev1] }", "answer: { text: \"Sometimes.\", sources: [made-up] }");
  assert.ok(check("myth", unknown).some((p) => /"made-up" is not in the source list/.test(p)));
});

test("a source nobody cites is refused, so the list cannot be padded", () => {
  const padded = consensus(
    "",
    '  - { id: extra1, kind: trial, citation: "Author C. A trial nobody uses on the page. 2019.", url: "https://example.org/c", checked: "2026-01-09", read: "The abstract." }\n',
  );
  assert.ok(check("consensus", padded).some((p) => /"extra1" is listed but no statement uses it/.test(p)));
});

test("a consensus page needs two sources and one pooled analysis", () => {
  const onlyGuides = consensus().replace("kind: meta-analysis", "kind: position-paper");
  assert.ok(check("consensus", onlyGuides).some((p) => /systematic review or meta-analysis/.test(p)));
});

test("sources need a real address, a kind, a check date and what was read", () => {
  const bad = myth()
    .replace('url: "https://example.org/a"', 'url: "example.org/a"')
    .replace("kind: systematic-review", "kind: blog")
    .replace('checked: "2026-01-09"', 'checked: "last week"')
    .replace('read: "The abstract."', 'read: ""');
  const problems = check("myth", bad);
  for (const expected of [/url must be an https address/, /kind must be one of/, /checked must be the date/, /read must say what was read/]) {
    assert.ok(problems.some((p) => expected.test(p)), `missing: ${expected}`);
  }
});

test("required sections, the verdict and related summaries are enforced", () => {
  const noUncertain = consensus().replace(/uncertain:\n {2}- \{ text: "Open question\.", sources: \[rev1\] \}\n/, "");
  assert.ok(check("consensus", noUncertain).some((p) => /^uncertain:/.test(p)));
  assert.ok(check("myth", myth().replace("verdict: partially-true", "verdict: false")).some((p) => /verdict must be one of/.test(p)));
  assert.ok(check("myth", myth().replace('title: "Does soreness mean growth?"', 'title: "Soreness means growth"')).some((p) => /question mark/.test(p)));
  assert.ok(check("myth", myth().replace('limits:\n  - "Small studies."\n', "")).some((p) => /^limits:/.test(p)));
  assert.ok(check("consensus", consensus().replace("related: [a-real-summary]", "related: [not-a-summary]")).some((p) => /no summary called "not-a-summary"/.test(p)));
  assert.deepEqual(Object.keys(verdicts), ["supported", "mostly-unsupported", "partially-true", "context-dependent", "insufficient"]);
});

test("only a complete review by a known person counts", () => {
  const good = `reviewed: { by: "${site.owner}", date: "2026-01-12" }\n`;
  const page = parsePage("consensus", "sleep-need", consensus(good));
  assert.deepEqual(checkPage(page, articles), []);
  assert.equal(lastReviewed(page), "2026-01-12");

  assert.ok(check("consensus", consensus('reviewed: { by: "Dr Nobody", date: "2026-01-12" }\n')).some((p) => /not a known reviewer/.test(p)));
  assert.ok(check("consensus", consensus(`reviewed: { by: "${site.owner}" }\n`)).some((p) => /needs a name and a date/.test(p)));
  assert.ok(check("consensus", consensus(`reviewed: { by: "${site.owner}", date: "2026-01-01" }\n`)).some((p) => /before the draft was written/.test(p)));
  // A source added after the review was not part of it.
  const late = consensus(good).replace('id: guide1, kind: guideline, citation: "An agency. Sleep guideline for adults. 2021.", url: "https://example.org/b", checked: "2026-01-09"', 'id: guide1, kind: guideline, citation: "An agency. Sleep guideline for adults. 2021.", url: "https://example.org/b", checked: "2026-02-01"');
  assert.ok(check("consensus", late).some((p) => /checked after the review date/.test(p)));
  assert.ok(check("myth", myth('expertReviewed: { by: "Dr X", credentials: "MD", date: "2026-01-12" }\n')).some((p) => /expertReviewed without reviewed/.test(p)));
  assert.deepEqual(knownReviewers, [site.owner]);
});

test("every consensus and myth file in the repository breaks no rule", () => {
  for (const kind of ["consensus", "myth"] as const) {
    for (const { page, problems } of loadPages(kind)) {
      assert.deepEqual(problems, [], `${kind}/${page.slug}`);
    }
  }
  assert.ok(loadPages("consensus").length + loadPages("myth").length >= 2, "the two first drafts should be there");
});

test("only reviewed pages are published, and each was reviewed by the site owner", () => {
  for (const kind of ["consensus", "myth"] as const) {
    const all = loadPages(kind);
    const published = kind === "consensus" ? getPublishedConsensus() : getPublishedMyths();
    assert.deepEqual(
      published.map((p) => p.slug),
      all.filter((l) => l.page.reviewed).map((l) => l.page.slug),
    );
    for (const p of published) assert.equal(p.reviewed?.by, site.owner);
    for (const l of all) assert.equal(l.published, Boolean(l.page.reviewed));
  }
});

test("the daily pipeline cannot write consensus or myth pages, or a review", () => {
  const dir = path.join(process.cwd(), "scripts", "pipeline");
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".ts"))) {
    const code = fs.readFileSync(path.join(dir, file), "utf8");
    assert.doesNotMatch(code, /content\/(consensus|myths)|content["'], ["'](consensus|myths)/, file);
    assert.doesNotMatch(code, /\breviewed\s*:/, `${file} must never write a review record`);
  }
});
