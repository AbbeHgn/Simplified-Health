import assert from "node:assert/strict";
import { test } from "node:test";
import matter from "gray-matter";
import { fullTextFromXml, type Candidate } from "../scripts/pipeline/sources";
import { renderMarkdown, SECTIONS, slugify, studyFact, type ArticleOutputType } from "../scripts/pipeline/summarise";
import { summaryAsText } from "../scripts/pipeline/verify";

const candidate: Candidate = {
  topic: "sleep",
  pmid: "12345678",
  pmcid: "PMC1234567",
  doi: "10.1000/example.2026.001",
  title: 'A trial of "early" bedtimes: effects on sleep',
  abstract: "Abstract text.",
  journal: "Journal of Examples",
  year: 2026,
  publishedDate: "2026-11-30",
  pubTypes: ["Randomized Controlled Trial"],
  isOpenAccess: true,
  authors: "Person A, Person B.",
  pubmedUrl: "https://pubmed.ncbi.nlm.nih.gov/12345678/",
};

const output: ArticleOutputType = {
  suitable: true,
  unsuitable_reason: "",
  title: "Does an earlier bedtime improve sleep?",
  finding: "An earlier bedtime added about 20 minutes of sleep in one small trial",
  summary: 'A small trial found "earlier" bedtimes added sleep: about 20 minutes.',
  evidence: "limited",
  evidence_reason: "One small, short trial with a self-reported outcome.",
  study_type: "Randomised controlled trial, 40 people, 2 weeks",
  participants: "40 adults",
  population: "Healthy adults aged 20 to 35 in one city",
  duration: "2 weeks",
  funding: "Not reported",
  conflicts: "None declared",
  takeaways: ["First takeaway.", "Second: with a colon."],
  terms: ["placebo"],
  research_question: "Does going to bed earlier add sleep?",
  what_they_did: "They assigned 40 people at random.",
  what_they_found: "- About 20 minutes more sleep.",
  what_it_means: "It may be worth trying.",
  who_it_applies_to: "Healthy young adults.",
  limitations: "- Small.\n- Short.",
  wider_evidence: "The paper does not discuss earlier research.",
};

test("a written summary survives the round trip to a file and back", () => {
  const md = renderMarkdown(candidate, output, "2026-12-09", {
    hadFullText: true,
    check: { date: "2026-12-09", claims: 14 },
  });
  const { data, content } = matter(md);
  assert.equal(data.title, output.title);
  assert.equal(data.finding, output.finding);
  assert.equal(data.summary, output.summary);
  assert.equal(data.evidence, "limited");
  assert.equal(data.evidenceReason, output.evidence_reason);
  assert.equal(data.date, "2026-12-09");
  assert.deepEqual(data.takeaways, output.takeaways);
  assert.equal(data.source.title, candidate.title);
  assert.equal(data.source.doi, candidate.doi);
  assert.equal(data.source.published, "2026-11-30");
  assert.equal(data.source.authors, "Person A, Person B");
  assert.equal(data.source.openAccess, true);
  assert.equal(data.study.basis, "full-text");
  assert.equal(data.study.participants, "40 adults");
  assert.equal(data.study.conflicts, "None declared");
  assert.equal(data.generated, true);
  assert.deepEqual(data.accuracyCheck, { date: "2026-12-09", claims: 14 });
  assert.equal(data.reviewed, undefined, "the pipeline never claims a human review");
  assert.equal(data.expertReviewed, undefined, "the pipeline never claims an expert review");
  for (const s of SECTIONS) assert.ok(content.includes(`## ${s.heading}`), s.heading);
});

test("a missing study fact is recorded as missing, and says where we looked", () => {
  assert.equal(studyFact("Not reported", true), "We did not find this in the paper");
  assert.equal(studyFact("not reported.", false), "Not stated in the abstract, which is all we could read");
  assert.equal(studyFact("", false), "Not stated in the abstract, which is all we could read");
  assert.equal(studyFact("  A university grant ", true), "A university grant");
  const md = renderMarkdown(candidate, output, "2026-12-09", { hadFullText: false });
  const { data } = matter(md);
  assert.equal(data.study.basis, "abstract");
  assert.equal(data.study.funding, "Not stated in the abstract, which is all we could read");
  assert.equal(data.accuracyCheck, undefined);
});

test("corrections are carried into the file", () => {
  const md = renderMarkdown(candidate, output, "2026-12-01", {
    hadFullText: true,
    corrections: [{ date: "2026-12-09", note: 'Fixed a "number".' }],
  });
  assert.deepEqual(matter(md).data.corrections, [{ date: "2026-12-09", note: 'Fixed a "number".' }]);
});

test("the fact-checker is shown every part of the summary", () => {
  const text = summaryAsText(output);
  for (const value of [
    output.title,
    output.finding,
    output.summary,
    output.evidence_reason,
    output.participants,
    output.population,
    output.duration,
    output.funding,
    output.conflicts,
    ...output.takeaways,
    output.research_question,
    output.what_they_did,
    output.what_they_found,
    output.what_it_means,
    output.who_it_applies_to,
    output.wider_evidence,
  ]) {
    assert.ok(text.includes(value), `missing from the checker's view: ${value}`);
  }
});

test("addresses are made from the headline and cut at a word", () => {
  assert.equal(slugify("Does an earlier bedtime improve sleep?"), "does-an-earlier-bedtime-improve-sleep");
  assert.equal(slugify("Athletes' reactions & caffeine"), "athletes-reactions-caffeine");
  const long = slugify("Does a very long question about training and food and sleep and stress and steps ever end?");
  assert.ok(long.length <= 70 && !long.endsWith("-"));
});

test("full text keeps the body and the funding statement, and drops the references", () => {
  const xml = `<article><front><article-meta><funding-group><funding-statement>Funded by the Example Council.</funding-statement></funding-group></article-meta></front>
<body><sec><title>Methods</title><p>${"We studied forty people for two weeks. ".repeat(40)}</p></sec></body>
<back><ack><p>We thank the participants.</p></ack><fn-group><fn><p>The authors declare no competing interests.</p></fn></fn-group>
<ref-list><ref><mixed-citation>Secret Reference 2001</mixed-citation></ref></ref-list></back></article>`;
  const text = fullTextFromXml(xml);
  assert.ok(text);
  assert.ok(text.includes("## Methods"));
  assert.ok(text.includes("Funded by the Example Council."));
  assert.ok(text.includes("no competing interests"));
  assert.ok(!text.includes("Secret Reference"));
  assert.equal(fullTextFromXml("<article><front></front></article>"), null, "no body means no full text");
});

test("funding and competing interests are found where PLOS-style papers keep them", () => {
  // Modelled on a real paper: the interests note sits beside the author list,
  // the funding statement is a titled section, and there is no end matter.
  const filler = "We reviewed forty-three studies of mindfulness and social media use. ".repeat(900);
  const xml = `<article><front><article-meta><author-notes><fn id="cor001"><p>* E-mail: someone@example.org</p></fn>
<fn id="coi001"><p><bold>Competing Interests: </bold>The authors have declared that no competing interests exist.</p></fn></author-notes></article-meta></front>
<body><sec id="sec001"><title>Introduction</title><p>${filler}</p></sec>
<sec id="funding-statement1" disp-level="1"><title>Funding Statement</title><p>The author(s) received no specific funding for this work.</p></sec></body></article>`;
  const text = fullTextFromXml(xml);
  assert.ok(text);
  assert.ok(text.includes("[Full text truncated]"), "the sample is long enough to be cut");
  assert.ok(text.includes("no competing interests exist"), "the interests note beside the author list is kept");
  assert.ok(text.includes("received no specific funding"), "a funding section past the cut is kept");
  assert.ok(!text.includes("someone@example.org"), "other author notes are left out");
});

test("the writer and checker formats convert to a schema the API accepts", async () => {
  const { zodOutputFormat } = await import("@anthropic-ai/sdk/helpers/zod");
  const { ArticleOutput } = await import("../scripts/pipeline/summarise");
  const { CheckOutput } = await import("../scripts/pipeline/verify");
  const writer = zodOutputFormat(ArticleOutput) as unknown as {
    schema: { properties: Record<string, unknown>; required: string[]; additionalProperties: boolean };
  };
  const keys = Object.keys(writer.schema.properties);
  for (const k of ["title", "finding", "evidence", "evidence_reason", "participants", "funding", "conflicts", ...SECTIONS.map((s) => s.key)]) {
    assert.ok(keys.includes(k), `writer schema is missing ${k}`);
  }
  assert.equal(writer.schema.required.length, keys.length, "every field is required");
  assert.equal(writer.schema.additionalProperties, false);
  const checker = zodOutputFormat(CheckOutput) as unknown as { schema: { properties: Record<string, unknown> } };
  assert.deepEqual(Object.keys(checker.schema.properties), ["claims", "rating_fits", "rating_note", "overall"]);
});
