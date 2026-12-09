import assert from "node:assert/strict";
import { test } from "node:test";
import { evidenceLabel, evidenceOrder, normaliseEvidence } from "../src/lib/article-format";
import { lastUpdated, lastVerified, reviewStage, reviewSteps, type ReviewFacts } from "../src/lib/editorial";
import { reportUrl, site } from "../src/lib/site";

const base: ReviewFacts = { generated: true, corrections: [] };

test("a summary with no human on record is pending human review", () => {
  assert.equal(reviewStage(base), "human-review-pending");
  assert.equal(reviewStage({ ...base, accuracyCheck: { date: "2026-12-07", claims: 12 } }), "human-review-pending");
});

test("human and expert review need their own record", () => {
  assert.equal(reviewStage({ ...base, reviewed: { by: "A Person", date: "2026-12-08" } }), "human-reviewed");
  assert.equal(
    reviewStage({ ...base, expertReviewed: { by: "A Person", credentials: "Registered dietitian", date: "2026-12-08" } }),
    "expert-reviewed",
  );
});

test("a known problem outranks every other state", () => {
  assert.equal(
    reviewStage({ ...base, reviewed: { by: "A Person", date: "2026-12-08" }, correctionRequired: "A number is wrong." }),
    "correction-required",
  );
});

test("review steps show what has not happened as not done", () => {
  const steps = reviewSteps(base);
  assert.deepEqual(
    steps.map((s) => [s.key, s.done]),
    [
      ["written", true],
      ["ai-check", false],
      ["human", false],
    ],
  );
  const full = reviewSteps({
    ...base,
    accuracyCheck: { date: "2026-12-07", claims: 9 },
    reviewed: { by: "A Person", date: "2026-12-08" },
  });
  assert.ok(full.every((s) => s.done));
  assert.ok(!full.some((s) => s.key === "expert"), "no expert step is shown unless an expert reviewed it");
});

test("last updated and last verified come from the record", () => {
  assert.equal(lastUpdated(base), undefined);
  assert.equal(lastVerified(base), undefined);
  const f: ReviewFacts = {
    ...base,
    accuracyCheck: { date: "2026-12-07", claims: 9 },
    reviewed: { by: "A Person", date: "2026-12-09" },
    corrections: [
      { date: "2026-12-06", note: "x" },
      { date: "2026-12-08", note: "y" },
    ],
  };
  assert.equal(lastUpdated(f), "2026-12-08");
  assert.equal(lastVerified(f), "2026-12-09");
});

test("five evidence ratings, each with a meaning and a rule", () => {
  assert.deepEqual(evidenceOrder, ["strong", "moderate", "limited", "mixed", "insufficient"]);
  for (const e of evidenceOrder) {
    assert.ok(evidenceLabel[e].hint.length > 20);
    assert.ok(evidenceLabel[e].criteria.length > 40);
  }
});

test("old and unknown rating words are handled safely", () => {
  assert.equal(normaliseEvidence("early"), "limited");
  assert.equal(normaliseEvidence("strong"), "strong");
  assert.equal(normaliseEvidence("proven"), "insufficient");
  assert.equal(normaliseEvidence(undefined), "insufficient");
});

test("the report link names the page and is safely encoded", () => {
  const url = reportUrl('Does "X" & Y work?', "/articles/x");
  assert.ok(url.startsWith(site.contactEmail ? "mailto:" : `${site.repoUrl}/issues/new?`));
  assert.ok(!/[ "<>]/.test(url), "no raw spaces or quotes in the link");
  assert.ok(url.includes(encodeURIComponent(`${site.url}/articles/x`)));
});
