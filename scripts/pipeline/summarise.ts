import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { glossary } from "../../src/content/glossary";
import { topics } from "../../src/content/topics";
import { model } from "./config";
import type { Candidate } from "./sources";

const glossarySlugs = glossary.map((g) => g.slug) as [string, ...string[]];

export const ArticleOutput = z.object({
  suitable: z
    .boolean()
    .describe("false if this study should not be summarised for a general audience (see the rules)"),
  unsuitable_reason: z.string().describe("Why it is unsuitable, or empty string if suitable"),
  title: z.string().describe("Plain-English headline, max 90 characters, states the finding"),
  summary: z.string().describe("One or two sentences, max 260 characters, the finding in plain words"),
  evidence: z.enum(["strong", "moderate", "early", "mixed"]),
  study_type: z
    .string()
    .describe('Short label like "Randomised controlled trial, 604 people, 3 years" or "Meta-analysis of 15 studies"'),
  takeaways: z.array(z.string()).min(2).max(4).describe("2 to 4 practical takeaways, one sentence each"),
  terms: z
    .array(z.enum(glossarySlugs))
    .max(5)
    .describe("Glossary terms used or implied in this summary, from the allowed list only"),
  what_they_studied: z.string().describe("Markdown. Who, how many, how long, what was measured."),
  what_they_found: z.string().describe("Markdown. The result, with real numbers from the paper where they help."),
  how_strong: z.string().describe("Markdown. Honest evidence assessment, including limits."),
  what_it_means: z.string().describe("Markdown. Practical, careful, no hype, no medical advice."),
});

export type ArticleOutputType = z.infer<typeof ArticleOutput>;

const SYSTEM_PROMPT = `You write for Simplified Health, a website that explains new health and fitness research to ordinary people in plain, warm, everyday English. Readers are curious but not scientists. Many don't speak English as a first language.

## Voice
- Short sentences. Everyday words. If a technical word is unavoidable, explain it in the same sentence.
- Friendly and calm, never hyped. No "game-changing", "breakthrough", "miracle", "hack".
- Use British spelling (summarise, fibre, programme) and metric units.
- Write in your own words. Never copy sentences from the paper. Quoting is not allowed.
- Use real numbers from the paper where they help understanding (how many people, how long, how big the effect). Never invent a number. If the paper doesn't give a figure, don't give one.
- Explain relative vs absolute risk when the paper reports relative risks.
- It is fine, and good, to say that a study found nothing, or that the evidence is weak.

## Format
Each article has four markdown sections, in this order. Use "## " headings exactly as named:
1. "## What they studied" - who took part, how many, for how long, what was compared and measured. 1 to 3 short paragraphs or a short list.
2. "## What they found" - the actual result. Use a bullet list for several numbers.
3. "## How strong is this evidence?" - start with one word: Strong, Moderate, Early or Mixed. Then explain honestly: design, size, length, funding concerns, who it applies to, what it can't tell us.
4. "## What it means for you" - practical and careful. What someone might reasonably do, and what they shouldn't over-read into it. Never give medical advice or tell people to change medication.
Return the body of each section without the heading; the site adds the headings.

## Evidence rating
- strong: large randomised trials, or a meta-analysis of many good studies, pointing the same way.
- moderate: good studies but fewer of them, or mostly observational, or a meta-analysis of mostly small or heterogeneous studies.
- early: a small or single study, or a pilot. Interesting, not settled.
- mixed: studies disagree, or a well-run trial didn't confirm earlier hopes.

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

  if (response.stop_reason === "refusal") {
    return {
      suitable: false,
      unsuitable_reason: `Model declined: ${response.stop_details?.explanation ?? "no explanation"}`,
      title: "",
      summary: "",
      evidence: "early",
      study_type: "",
      takeaways: ["", ""],
      terms: [],
      what_they_studied: "",
      what_they_found: "",
      how_strong: "",
      what_it_means: "",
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

export function renderMarkdown(
  c: Candidate,
  a: ArticleOutputType,
  date: string,
  check?: { date: string; claims: number },
  corrections: { date: string; note: string }[] = [],
): string {
  const fm = [
    "---",
    `title: ${yamlString(a.title)}`,
    `summary: ${yamlString(a.summary)}`,
    `topic: ${c.topic}`,
    `date: "${date}"`,
    `evidence: ${a.evidence}`,
    `studyType: ${yamlString(a.study_type)}`,
    "source:",
    `  title: ${yamlString(c.title)}`,
    `  journal: ${yamlString(c.journal)}`,
    `  year: ${c.year}`,
    `  url: ${yamlString(c.pubmedUrl)}`,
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

  const body = [
    "## What they studied",
    "",
    a.what_they_studied.trim(),
    "",
    "## What they found",
    "",
    a.what_they_found.trim(),
    "",
    "## How strong is this evidence?",
    "",
    a.how_strong.trim(),
    "",
    "## What it means for you",
    "",
    a.what_it_means.trim(),
    "",
  ].join("\n");

  return `${fm}\n\n${body}`;
}
