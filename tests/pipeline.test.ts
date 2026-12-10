import assert from "node:assert/strict";
import { test } from "node:test";
import Anthropic from "@anthropic-ai/sdk";
import matter from "gray-matter";
import { scoreCandidate } from "../scripts/pipeline/select";
import { basisOf, fullTextFromXml, type Candidate } from "../scripts/pipeline/sources";
import { costOf, isAccountProblem } from "../scripts/pipeline/usage";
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
    basis: "full-text",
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
  assert.equal(data.study.tables, true, "the full text now includes the tables, and the file says so");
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
  const md = renderMarkdown(candidate, output, "2026-12-09", { basis: "abstract" });
  const { data } = matter(md);
  assert.equal(data.study.basis, "abstract");
  assert.equal(data.study.tables, undefined, "an abstract has no tables");
  assert.equal(data.study.funding, "Not stated in the abstract, which is all we could read");
  assert.equal(data.accuracyCheck, undefined);
});

test("corrections are carried into the file", () => {
  const md = renderMarkdown(candidate, output, "2026-12-01", {
    basis: "full-text-cut",
    corrections: [{ date: "2026-12-09", note: 'Fixed a "number".' }],
  });
  assert.deepEqual(matter(md).data.corrections, [{ date: "2026-12-09", note: 'Fixed a "number".' }]);
  assert.equal(matter(md).data.study.basis, "full-text-cut", "a paper that was cut short is recorded as cut");
});

test("what was read is recorded honestly: abstract, whole text, or a text that was cut", () => {
  assert.equal(basisOf(null), "abstract");
  const short = fullTextFromXml(`<article><body><sec><title>Methods</title><p>${"Forty people took part. ".repeat(60)}</p></sec></body></article>`);
  assert.ok(short);
  assert.equal(basisOf(short), "full-text");
  const long = fullTextFromXml(`<article><body><p>${"Forty people took part. ".repeat(3000)}</p></body></article>`, 40_000);
  assert.ok(long);
  assert.equal(basisOf(long), "full-text-cut");
});

test("character codes in a paper are turned into the characters they stand for", () => {
  const xml = `<article><body><p>${"Filler sentence for length. ".repeat(50)}Risk fell by 12&#x2013;15&#37; (p &lt; 0.05), a &#8220;modest&#8221; effect in the A&amp;B group. An invalid code &#x110000; is dropped.</p></body></article>`;
  const text = fullTextFromXml(xml);
  assert.ok(text);
  assert.ok(text.includes("12\u201315%"), text.slice(-200));
  assert.ok(text.includes("p < 0.05"));
  assert.ok(text.includes("\u201Cmodest\u201D"));
  assert.ok(text.includes("A&B group"));
  assert.ok(!text.includes("&#"));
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
  const text = fullTextFromXml(xml, 40_000);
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

test("study plans and abstract collections are left out, finished trials that mention a protocol are kept", () => {
  const paper = (title: string, abstract = "We randomised 60 adults to two groups for 12 weeks. ".repeat(20), pubTypes = ["Randomized Controlled Trial"]) =>
    scoreCandidate({ ...candidate, title, abstract, pubTypes });
  // Kept: the word describes what the participants did.
  assert.ok(paper("Effects of a 12-week resistance training protocol on muscle strength in older adults").score > 0);
  assert.ok(paper("Sleep and exercise in adults", "Participants followed a supervised training protocol three times a week. ".repeat(12)).score > 0);
  // Left out: plans without results.
  for (const title of [
    "Exercise and sleep in older adults: a study protocol",
    "Protocol for a randomised controlled trial of creatine and strength training",
    "Mediterranean diet and cognition: study protocol for a randomized trial",
    "The WALK trial: rationale and design",
  ]) {
    assert.equal(paper(title).score, -100, title);
  }
  assert.equal(paper("Walking and mood in adults", "Participants will be randomised to walking or usual activity. ".repeat(12)).score, -100);
  assert.equal(paper("Walking and mood in adults", undefined, ["Clinical Trial Protocol"]).score, -100);
  // Left out: not one study.
  assert.equal(paper("Abstract Supplement: Basic Science and Pathogenesis").score, -100);
  assert.equal(paper("Conference abstracts of the nutrition and exercise congress").score, -100);
});

test("an empty account stops the run, and the cost of a call is worked out from its token counts", () => {
  const lowCredit = new Anthropic.BadRequestError(
    400,
    { type: "error", error: { type: "invalid_request_error", message: "Your credit balance is too low to access the Anthropic API." } },
    "Your credit balance is too low to access the Anthropic API.",
    new Headers(),
  );
  assert.equal(isAccountProblem(lowCredit), true);
  assert.equal(isAccountProblem(new Anthropic.AuthenticationError(401, undefined, "invalid x-api-key", new Headers())), true);
  assert.equal(isAccountProblem(new Anthropic.RateLimitError(429, undefined, "slow down", new Headers())), false);
  assert.equal(isAccountProblem(new Error("network down")), false);
  // 10,000 tokens read and 2,000 written on Opus 5.5: 10,000 x $4 + 2,000 x $20, per million.
  assert.equal(costOf("claude-opus-5-5", { input_tokens: 10_000, output_tokens: 2_000 })?.toFixed(3), "0.080");
  assert.equal(costOf("a-model-with-no-price", { input_tokens: 1, output_tokens: 1 }), null);
});

test("tables are read as rows, figures as captions, and a picture table says it could not be read", () => {
  const xml = `<article><body><sec><title>Results</title><p>${"Strength rose in both groups. ".repeat(40)}</p>
<table-wrap id="t1"><label>Table 1</label><caption><title>Change in strength after 12 weeks</title></caption>
<table><thead><tr><th>Group</th><th>n</th><th>Change, kg (95% CI)</th></tr></thead>
<tbody><tr><td>Training</td><td>30</td><td>8.2 (5.1&#x2013;11.3)</td></tr><tr><td>Control</td><td>30</td><td>0.4 (&#x2212;1.9 to 2.7)</td></tr></tbody></table>
<table-wrap-foot><p>CI, confidence interval.</p></table-wrap-foot></table-wrap>
<table-wrap id="t2"><label>Table 2</label><caption><p>Diet records</p></caption><graphic href="t2.png"/></table-wrap>
<fig id="f1"><label>Figure 1</label><caption><p>Strength over time in the two groups.</p></caption><graphic href="f1.png"/></fig>
</sec></body></article>`;
  const text = fullTextFromXml(xml);
  assert.ok(text);
  assert.ok(text.includes("[Table 1. Change in strength after 12 weeks]"), text);
  assert.ok(text.includes("Group | n | Change, kg (95% CI)"));
  assert.ok(text.includes("Training | 30 | 8.2 (5.1\u201311.3)"), "numbers and character codes in cells survive");
  assert.ok(text.includes("Notes: CI, confidence interval."));
  assert.ok(text.includes("[End of Table 1]"));
  assert.ok(text.includes("[Table 2. Diet records. This table is a picture and could not be read.]"));
  assert.ok(text.includes("[Figure 1, not shown. Its caption: Strength over time in the two groups.]"));
  assert.ok(!/<t[dhr]/.test(text));
});

test("a table published as both a picture and rows is read from its rows, and counts in the paper's header are left alone", () => {
  // The shape PLOS uses: the picture and the real table side by side, with processing notes in between.
  const xml = `<article><front><counts><fig-count count="1"/><table-count count="1"/></counts></front>
<body><sec><title>Methods</title><p>${"Adults were recruited from two clinics. ".repeat(30)}</p>
<table-wrap position="float" id="t001"><object-id pub-id-type="doi">10.1371/example.t001</object-id><label>Table 1</label><caption><title>Who took part.</title></caption>
<alternatives><graphic id="t001g" xlink:href="t001.webp"><?image-name t001.webp?><?image-size 223540?></graphic>
<table frame="hsides"><colgroup span="1"><col align="left" span="1"/></colgroup><thead><tr><th align="left" rowspan="1" colspan="1">Group</th><th align="left">Age, years</th></tr></thead>
<tbody><tr><td align="left">Training</td><td align="left">41 &lt; 65</td></tr></tbody></table></alternatives></table-wrap>
<p>The sentence after the table is still there.</p>
<fig id="f1"><label>Fig 1</label><caption><title>Flow of participants.</title></caption><graphic xlink:href="f1.webp"/></fig>
</sec></body></article>`;
  const text = fullTextFromXml(xml);
  assert.ok(text);
  assert.ok(text.includes("[Table 1. Who took part.]"), text);
  assert.ok(text.includes("Group | Age, years"));
  assert.ok(text.includes("Training | 41 < 65"));
  assert.ok(!text.includes("could not be read"));
  assert.ok(!text.includes("10.1371/example.t001"), "the table's own id is not part of its text");
  assert.ok(text.includes("The sentence after the table is still there."));
  assert.ok(text.includes("[Fig 1, not shown. Its caption: Flow of participants.]"));
  assert.ok(text.includes("Adults were recruited from two clinics."));
});
