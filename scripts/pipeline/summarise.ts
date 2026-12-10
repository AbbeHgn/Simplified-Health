import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { glossary } from "../../src/content/glossary";
import { topics } from "../../src/content/topics";
import { evidenceLabel, evidenceOrder, ratingFactors } from "../../src/lib/article-format";
import { model } from "./config";
import { recordUsage } from "./usage";
import type { Candidate, StudyBasis } from "./sources";

const glossarySlugs = glossary.map((g) => g.slug) as [string, ...string[]];

export const ArticleOutput = z.object({
  suitable: z
    .boolean()
    .describe("false if this study should not be summarised for a general audience (see the rules)"),
  unsuitable_reason: z.string().describe("Why it is unsuitable, or empty string if suitable"),
  title: z
    .string()
    .describe(
      "A short question a reader might type into a search engine, max 65 characters, that this study speaks to. It must not state or hint at the answer.",
    ),
  finding: z
    .string()
    .describe("One line, max 110 characters: what this particular study found, in cautious plain words"),
  summary: z.string().describe("One or two sentences, max 260 characters, the finding in plain words"),
  evidence: z.enum(["strong", "moderate", "limited", "mixed", "insufficient"]),
  evidence_reason: z
    .string()
    .describe(
      "One or two sentences, max 320 characters: why this rating, naming the factors that decided it (for example size, consistency, risk of bias, directness).",
    ),
  study_type: z
    .string()
    .describe('Short label like "Randomised controlled trial, 604 people, 3 years" or "Meta-analysis of 15 studies"'),
  participants: z
    .string()
    .describe('How many people (and for a review, how many studies) took part, as the source states it. Exactly "Not reported" if the source does not say.'),
  population: z
    .string()
    .describe('Who was studied: age, sex, health, training status, country, as far as the source states. Exactly "Not reported" if the source does not say.'),
  duration: z
    .string()
    .describe('How long the study or follow-up ran, as the source states it. Exactly "Not reported" if the source does not say.'),
  funding: z
    .string()
    .describe('Who paid for the study, as the source states it. Exactly "Not reported" if the source text you were given does not say.'),
  conflicts: z
    .string()
    .describe('Conflicts of interest the authors declared, in one sentence, or "None declared" if the source says there were none. Exactly "Not reported" if the source text you were given does not say.'),
  takeaways: z.array(z.string()).min(2).max(4).describe("2 to 4 practical takeaways, one sentence each"),
  terms: z
    .array(z.enum(glossarySlugs))
    .max(5)
    .describe("Glossary terms used or implied in this summary, from the allowed list only"),
  research_question: z.string().describe("Markdown. One short paragraph: what the researchers wanted to find out, and why it matters."),
  what_they_did: z.string().describe("Markdown. Who, how many, how long, what was compared and measured."),
  what_they_found: z
    .string()
    .describe("Markdown. The result in words first, then the real numbers from the paper where they help, each explained so a 14-year-old could follow it. Absolute effects and the likely range when the paper gives them."),
  what_it_means: z.string().describe("Markdown. Practical, careful, no hype, no medical advice."),
  who_it_applies_to: z.string().describe("Markdown. One short paragraph: who the result can and cannot be applied to."),
  limitations: z.string().describe("Markdown. A bullet list of the limits of this study, in plain words."),
  wider_evidence: z
    .string()
    .describe("Markdown. How the result fits with earlier research, using only what the paper itself says about earlier research."),
});

export type ArticleOutputType = z.infer<typeof ArticleOutput>;

const SYSTEM_PROMPT = `You write for Simplified Health, a website that explains new health and fitness research to ordinary people in plain, warm, everyday English. Readers are curious but not scientists. Many don't speak English as a first language. Write so that a 14-year-old who has never read a study could follow every sentence.

## Voice
- Short sentences. Everyday words. If a technical word is unavoidable, explain it in the same sentence.
- Friendly and calm, never hyped. No "game-changing", "breakthrough", "miracle", "hack".
- Use British spelling (summarise, fibre, programme) and metric units.
- Write in your own words. Never copy sentences from the paper. Quoting is not allowed.
- Use real numbers from the paper where they help understanding (how many people, how long, how big the effect). Never invent a number. If the paper doesn't give a figure, don't give one.
- Explain relative vs absolute risk when the paper reports relative risks.
- Every number must make sense to that reader without looking anything up. The rules are under "Numbers a teenager can follow".
- It is fine, and good, to say that a study found nothing, or that the evidence is weak.

## Numbers a teenager can follow
Assume the reader knows no statistics at all. A number they cannot picture is worse than no number.
- Say the finding in words first, then give the number: "a small drop" comes before "-0.22".
- Never leave a bare statistic. The first time a kind of number appears, say in one plain sentence what it measures, what "no difference" looks like on it (0 for a score, 1 for a ratio), and which direction is the hoped-for one.
- Scores with no real-world unit (a standardised mean difference, Hedges g, Cohen's d, any "effect size"): say that the studies used different tests, so the results were put on one shared scale; that 0 means no difference; and that by a common rule of thumb about 0.2 is small, 0.5 is medium and 0.8 is large. Then say which of these this result is. Present the rule of thumb as a general convention, not as something this paper says, unless the paper says it.
- Ratios (relative risk, odds ratio, hazard ratio): say that 1 means no difference, turn the ratio into "x% higher" or "x% lower", and give the real numbers per 100 or per 1,000 people whenever the paper has them. If it does not, say that we cannot tell how many people this means.
- Ranges (confidence intervals): explain once that a study never gives one exact answer, so researchers give the range where the real answer most likely lies. Then say what this particular range means: is all of it on the helpful side, or does it reach "no difference"?
- Certainty or quality ratings (for example GRADE): say that they show how much the researchers themselves trust the result, name the levels, and say where this result sits.
- Leave out p values, I-squared and the names of statistical tests. Say what they mean instead: "unlikely to be chance", "the studies disagreed a lot".
- A technical name for what was measured ("cognitive restraint", "sleep latency") comes with its everyday meaning each time it matters, not only once at the top.
- Use everyday comparisons when the paper supports them ("about 1 kg", "10 minutes sooner", "3 fewer people in every 100"). Never make up a comparison, and never convert a score into a real-world unit yourself.
- When what_they_found holds several numbers, open it with one or two sentences that give the short version in words only. If the numbers need explaining, add a short list headed "How to read the numbers" before the results.

## Headline
- "title" is a short question that a reader might search for and that this study speaks to, for example "Do more sets build more muscle?" or "How late is too late to drink coffee?". It never states or hints at the answer, and it never promises more than one study can deliver.
- "finding" is one cautious line on what this particular study found. A single study cannot settle a broad question, so word it as what this study found, not as the final answer.

## Format
Each article has seven markdown sections, in this order:
1. research_question - one short paragraph: what the researchers wanted to find out and why it matters.
2. what_they_did - who took part, how many, for how long, what was compared and measured. 1 to 3 short paragraphs or a short list.
3. what_they_found - the actual result, words first and numbers second. Use a bullet list for several numbers, and explain how to read them. When the paper reports them, give absolute effects (for example "from 12 in 100 to 9 in 100"), not only relative ones, and give the confidence interval in plain words (the range the true effect probably lies in).
4. what_it_means - practical and careful. What someone might reasonably do, and what they should not over-read into it. Never give medical advice or tell people to change medication.
5. who_it_applies_to - one short paragraph on who was studied and who the result may not apply to.
6. limitations - a bullet list of the limits: design, size, length, measurement, funding concerns, what it cannot tell us. If you only had the abstract, say that here. In the full text you are given, a table appears as plain rows between a line like "[Table 1. ...]" and "[End of Table 1]", with cells divided by " | ". Read the numbers from these rows with care and never guess a cell you cannot read. Figures are not included, only their captions, so never describe what a figure shows beyond its caption. If the text contains "[Full text truncated]", the end of the paper was not given to you: say so here.
7. wider_evidence - how this fits with earlier research, using only what this paper says about earlier research. If the text you were given does not discuss earlier research, say in one sentence that it does not, and add nothing from your own knowledge.
Return the body of each section without a heading; the site adds the headings.

Keep two distinctions clear wherever they apply:
- A link is not a cause. For observational studies, write "was linked to" or "went along with", never "causes", "leads to", "reduces" or "protects".
- Statistically significant is not the same as important. If an effect is statistically significant but small, say that it is small.

## Study facts
Fill participants, population, duration, funding and conflicts only from the source text. If the text you were given does not state one of them, return exactly "Not reported" for it. Never guess, and never fill a gap from memory of the paper.

## Evidence rating
Choose one rating and explain it in evidence_reason. Weigh all of these, and never rate on study design alone:
${ratingFactors.map((f) => `- ${f.name}: ${f.question}`).join("\n")}

The ratings:
${evidenceOrder.map((e) => `- ${e}: ${evidenceLabel[e].criteria}`).join("\n")}

A meta-analysis of weak or very varied studies is not strong. If the authors grade their own certainty (for example with GRADE) as low or very low, the rating cannot be higher than limited, or mixed when results conflict. One trial on its own is at most moderate.

## When to mark a study unsuitable
Set suitable=false if: it is about a specific disease treatment or drug rather than everyday health, fitness, food or sleep; it is in animals or cells; it is a protocol, editorial, or case report; it needs clinical context a layperson can't act on; the abstract is too thin to summarise honestly; you are not confident you understand the result; or it does not genuinely fit the section you are given. Section notes: brain-foods is about food, nutrients and everyday habits such as exercise and sleep, not computer brain-training programmes or therapies. fat-loss covers food, exercise and habits, not weight-loss medication or surgery. stress-mood covers everyday habits for stress and mood in the general population, not treatment of diagnosed mental illness. longevity covers habits and fitness linked to living longer and staying capable, not anti-ageing drugs.

## Topic
The article belongs to one of these site sections: ${topics.map((t) => `${t.slug} (${t.name})`).join(", ")}. Write for the section you are given.

## Glossary
Pick up to 5 glossary terms (by slug) that a reader would need for this article. Allowed slugs: ${glossarySlugs.join(", ")}.`;

export async function summarise(
  client: Anthropic,
  candidate: Candidate,
  fullText: string | null,
  /** Set on a second attempt: the earlier draft and what the fact-checker found wrong with it. */
  revision?: { draft: string; issues: string[] },
): Promise<ArticleOutputType> {
  const userContent = [
    `Section: ${candidate.topic}`,
    `Title: ${candidate.title}`,
    `Journal: ${candidate.journal}, ${candidate.year}`,
    `Publication types: ${candidate.pubTypes.join(", ") || "not stated"}`,
    `Authors: ${candidate.authors || "not stated"}`,
    "",
    "## Abstract",
    candidate.abstract,
    fullText ? "\n## Full text (open access)\n" + fullText : "\n(Full text not available; work from the abstract only and say so in the evidence section if it limits you.)",
    ...(revision
      ? [
          "",
          "## Your earlier draft",
          revision.draft,
          "",
          "## Problems an independent fact-checker found in that draft",
          ...revision.issues.map((i) => `- ${i}`),
          "",
          "Write the summary again with every one of these problems fixed. Remove any claim you cannot support from the source above.",
        ]
      : []),
  ].join("\n");

  const response = await client.messages.parse({
    model,
    max_tokens: 16000,
    output_config: { effort: "high", format: zodOutputFormat(ArticleOutput) },
    system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: userContent }],
  });
  recordUsage(model, response.usage);

  if (response.stop_reason === "refusal") {
    return {
      suitable: false,
      unsuitable_reason: `Model declined: ${response.stop_details?.explanation ?? "no explanation"}`,
      title: "",
      finding: "",
      summary: "",
      evidence: "insufficient",
      evidence_reason: "",
      study_type: "",
      participants: "",
      population: "",
      duration: "",
      funding: "",
      conflicts: "",
      takeaways: ["", ""],
      terms: [],
      research_question: "",
      what_they_did: "",
      what_they_found: "",
      what_it_means: "",
      who_it_applies_to: "",
      limitations: "",
      wider_evidence: "",
    };
  }
  if (!response.parsed_output) {
    throw new Error(`Could not parse model output for PMID ${candidate.pmid} (stop_reason=${response.stop_reason})`);
  }
  return response.parsed_output;
}

export function slugify(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (slug.length <= 70) return slug;
  // Cut at a word boundary so the address never ends mid-word.
  const cut = slug.slice(0, 70);
  return cut.slice(0, cut.lastIndexOf("-"));
}

function yamlString(s: string): string {
  return JSON.stringify(s);
}

/** The sections of a summary, in the order they appear on the page. */
export const SECTIONS: { key: keyof ArticleOutputType & string; heading: string }[] = [
  { key: "research_question", heading: "The research question" },
  { key: "what_they_did", heading: "What the researchers did" },
  { key: "what_they_found", heading: "What they found" },
  { key: "what_it_means", heading: "What this means in practice" },
  { key: "who_it_applies_to", heading: "Who this applies to" },
  { key: "limitations", heading: "Limitations" },
  { key: "wider_evidence", heading: "How it fits with other research" },
];

/**
 * A study fact as it is stored. When the writer could not find it, we record
 * where it looked, so the page never implies the paper is silent when we only
 * read the abstract.
 */
export function studyFact(value: string, hadFullText: boolean): string {
  const v = value.trim();
  if (v && !/^not (reported|stated)\.?$/i.test(v)) return v;
  return hadFullText ? "We did not find this in the paper" : "Not stated in the abstract, which is all we could read";
}

export function renderMarkdown(
  c: Candidate,
  a: ArticleOutputType,
  date: string,
  opts: {
    /** What the writer could read: the paper's text, the first part of it, or only the abstract */
    basis: StudyBasis;
    check?: { date: string; claims: number };
    corrections?: { date: string; note: string }[];
  },
): string {
  const { basis, check, corrections = [] } = opts;
  const hadFullText = basis !== "abstract";
  const fm = [
    "---",
    `title: ${yamlString(a.title)}`,
    `finding: ${yamlString(a.finding)}`,
    `summary: ${yamlString(a.summary)}`,
    `topic: ${c.topic}`,
    `date: "${date}"`,
    `evidence: ${a.evidence}`,
    `evidenceReason: ${yamlString(a.evidence_reason)}`,
    `studyType: ${yamlString(a.study_type)}`,
    "source:",
    `  title: ${yamlString(c.title)}`,
    `  journal: ${yamlString(c.journal)}`,
    `  year: ${c.year}`,
    `  url: ${yamlString(c.pubmedUrl)}`,
    ...(c.doi ? [`  doi: ${yamlString(c.doi)}`] : []),
    ...(/^\d{4}-\d{2}-\d{2}$/.test(c.publishedDate) ? [`  published: "${c.publishedDate}"`] : []),
    ...(c.authors ? [`  authors: ${yamlString(c.authors.replace(/\.$/, ""))}`] : []),
    `  openAccess: ${c.isOpenAccess}`,
    "study:",
    `  basis: ${basis}`,
    // Since 2026-12-10 the full text includes the paper's tables as plain rows.
    ...(hadFullText ? ["  tables: true"] : []),
    `  participants: ${yamlString(studyFact(a.participants, hadFullText))}`,
    `  population: ${yamlString(studyFact(a.population, hadFullText))}`,
    `  duration: ${yamlString(studyFact(a.duration, hadFullText))}`,
    `  funding: ${yamlString(studyFact(a.funding, hadFullText))}`,
    `  conflicts: ${yamlString(studyFact(a.conflicts, hadFullText))}`,
    "terms:",
    ...a.terms.map((t) => `  - ${t}`),
    "takeaways:",
    ...a.takeaways.map((t) => `  - ${yamlString(t)}`),
    "generated: true",
    ...(check ? ["accuracyCheck:", `  date: "${check.date}"`, `  claims: ${check.claims}`] : []),
    ...(corrections.length
      ? ["corrections:", ...corrections.flatMap((c) => [`  - date: "${c.date}"`, `    note: ${yamlString(c.note)}`])]
      : []),
    "---",
  ].join("\n");

  const body = SECTIONS.flatMap((s) => [`## ${s.heading}`, "", String(a[s.key]).trim(), ""]).join("\n");

  return `${fm}\n\n${body}`;
}
