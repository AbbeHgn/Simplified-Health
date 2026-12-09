/**
 * Checks on the published summaries themselves. These run on every build of
 * the test suite, so a summary with a missing field, a broken date or a label
 * it has not earned is caught before it reaches the site.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import matter from "gray-matter";
import { glossary } from "../src/content/glossary";
import { topics } from "../src/content/topics";
import { getActiveTopics, getAllArticles, getRelatedArticles } from "../src/lib/articles";

const DIR = path.join(process.cwd(), "src", "content", "articles");
const files = fs.readdirSync(DIR).filter((f) => f.endsWith(".md"));
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const glossarySlugs = new Set(glossary.map((g) => g.slug));
const topicSlugs = new Set<string>(topics.map((t) => t.slug));

test("there are summaries to check", () => {
  assert.ok(files.length > 0);
  assert.equal(getAllArticles().length, files.length, "every file should load as a published summary");
});

for (const file of files) {
  const { data, content } = matter(fs.readFileSync(path.join(DIR, file), "utf8"));

  test(`${file}: required fields`, () => {
    for (const key of ["title", "summary", "topic", "date", "evidence", "studyType", "source", "takeaways"]) {
      assert.ok(data[key], `missing ${key}`);
    }
    assert.ok(topicSlugs.has(data.topic), `unknown topic ${data.topic}`);
    assert.match(String(data.date), ISO);
    assert.ok(["strong", "moderate", "limited", "mixed", "insufficient", "early"].includes(data.evidence));
    assert.ok(data.takeaways.length >= 2 && data.takeaways.length <= 4, "2 to 4 takeaways");
    assert.ok(content.trim().length > 400, "body text is present");
  });

  test(`${file}: short headline with a finding line under it`, () => {
    assert.ok(String(data.title).length <= 90, "the headline should be short");
    assert.ok(data.finding, "a line saying what this study found is needed under the headline");
  });

  test(`${file}: the original study is identified`, () => {
    assert.match(String(data.source.url), /^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/);
    assert.ok(data.source.title && data.source.journal && Number(data.source.year) > 1950);
    if (data.source.doi) assert.match(String(data.source.doi), /^10\.\d{4,9}\/\S+$/);
    if (data.source.published) {
      assert.match(String(data.source.published), ISO);
      assert.ok(String(data.source.published) <= String(data.date), "a study cannot be newer than its summary");
    }
  });

  test(`${file}: glossary terms exist`, () => {
    for (const term of data.terms ?? []) assert.ok(glossarySlugs.has(term), `unknown glossary term ${term}`);
  });

  test(`${file}: review labels are backed by a record`, () => {
    if (data.accuracyCheck) {
      assert.match(String(data.accuracyCheck.date), ISO);
      assert.ok(Number(data.accuracyCheck.claims) > 0);
    }
    if (data.reviewed) {
      assert.ok(data.reviewed.by && ISO.test(String(data.reviewed.date)), "a human review needs a name and a date");
    }
    if (data.expertReviewed) {
      assert.ok(
        data.expertReviewed.by && data.expertReviewed.credentials && ISO.test(String(data.expertReviewed.date)),
        "an expert review needs a name, a qualification and a date",
      );
    }
    for (const c of data.corrections ?? []) assert.ok(ISO.test(String(c.date)) && c.note);
  });
}

test("a summary is only shown as human reviewed when a named person is on record", () => {
  for (const a of getAllArticles()) {
    if (a.stage === "human-reviewed") assert.ok(a.reviewed?.by && a.reviewed?.date, a.slug);
    if (a.stage === "expert-reviewed") assert.ok(a.expertReviewed?.by && a.expertReviewed?.credentials, a.slug);
    if (!a.reviewed && !a.expertReviewed && !a.correctionRequired) assert.equal(a.stage, "human-review-pending", a.slug);
  }
});

test("dates derived for each summary are consistent", () => {
  for (const a of getAllArticles()) {
    if (a.updated) assert.ok(a.updated >= a.date, `${a.slug}: updated before published`);
    if (a.verified) assert.ok(a.verified >= a.date, `${a.slug}: verified before published`);
    assert.ok(a.readingMinutes >= 1);
    assert.ok(a.headings.length >= 3, `${a.slug}: sections for the table of contents`);
    assert.ok(!/<script|<iframe|onerror=/i.test(a.bodyHtml), `${a.slug}: raw HTML must not be rendered`);
  }
});

test("only topics with summaries are offered in menus", () => {
  const active = getActiveTopics();
  assert.ok(active.length > 0 && active.length <= topics.length);
  for (const t of active) assert.ok(t.count > 0);
});

test("related summaries never include the summary itself", () => {
  for (const a of getAllArticles()) {
    const related = getRelatedArticles(a, 3);
    assert.ok(related.length <= 3);
    assert.ok(related.every((r) => r.slug !== a.slug));
  }
});
