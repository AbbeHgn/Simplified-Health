import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { evidenceLabel, evidenceOrder } from "../../src/lib/article-format";
import { model } from "./config";
import { recordUsage } from "./usage";
import { SECTIONS, type ArticleOutputType } from "./summarise";

/**
 * Second pass: an independent check of a finished summary against the study it
 * describes. The writer and the checker are separate calls, so the checker
 * starts from the paper, not from the writer's reasoning.
 */

export const CheckOutput = z.object({
  claims: z
    .array(
      z.object({
        claim: z.string().describe("One factual claim from the summary, quoted or closely paraphrased"),
        supported: z.enum(["yes", "partly", "no"]),
        note: z
          .string()
          .describe("Empty if supported. Otherwise what the source actually says, and the correction needed."),
      }),
    )
    .describe("Every number, group size, duration, effect size, direction of effect and causal statement in the summary"),
  rating_fits: z.boolean().describe("Does the evidence rating, and the reason given for it, fit the study under the site's rules?"),
  rating_note: z.string().describe("Empty if the rating fits. Otherwise which rating fits and why."),
  overall: z
    .enum(["accurate", "minor_issues", "serious_issues"])
    .describe(
      "accurate: every claim supported. minor_issues: small imprecision that would not mislead. serious_issues: a wrong or invented number, a wrong direction, cause claimed from observational data, or advice the study does not support.",
    ),
});

export type CheckResult = z.infer<typeof CheckOutput>;

const CHECKER_PROMPT = `You are the fact-checker for Simplified Health, a website that explains health research to the public. A writer has summarised a study. Your only job is to protect readers from errors.

Work from the source text you are given, and nothing else. Do not use outside knowledge to fill gaps: if the source does not state something, the summary must not state it either.

Method:
1. List every checkable claim in the summary: each number, the count of people or studies, durations, doses, effect sizes, percentages, which group did better, and every statement about cause and effect. Include the headline, the one-line summary, the study-type label and the takeaways, not just the body.
2. For each claim, find it in the source. Mark it "yes" if the source states it or it follows by simple arithmetic or fair rounding. Mark it "partly" if it is roughly right but imprecise or missing an important condition. Mark it "no" if the source contradicts it or does not contain it.
3. Flag as unsupported: numbers not in the source; relative risk presented as absolute risk; cause-and-effect wording for observational findings; results from a subgroup presented as the main result; a finding in one population stretched to everyone; practical advice that goes beyond what the study tested; hype.
4. Check the study facts (participants, who was studied, duration, funding, conflicts of interest). Each must be stated in the source, or say that it was not reported. A fact filled in from outside the source is unsupported.
5. Check the section on how the study fits with other research. It may only repeat what the source itself says about earlier research.
6. Check the evidence rating and the reason given for it against these rules. A rating weighs design, risk of bias, size, consistency, directness, precision, replication and applicability together, never design alone.
${evidenceOrder.map((e) => `   - ${e}: ${evidenceLabel[e].criteria}`).join("\n")}
   A meta-analysis of weak or very varied studies is not strong. If the authors grade their own certainty as low or very low, the rating cannot be higher than limited, or mixed when results conflict. Older summaries may use the word "early", which means the same as limited.

7. The summary is written for readers who know no statistics, so it explains how to read its numbers. A general explanation of a kind of number is not a claim about this study, and you do not mark it "no" because the source lacks it. This covers: what zero means on a shared scale, the common rule of thumb that about 0.2 is a small, 0.5 a medium and 0.8 a large standardised difference, that 1 means no difference for a ratio, what a confidence interval is, and what the levels of a certainty rating such as GRADE mean. Do check that each explanation is correct and is applied correctly to this study's numbers. Calling 0.22 large, saying a range rules out "no difference" when it includes it, or turning a score into a real-world unit the source does not give, is a serious issue.

Be strict but fair. Plain everyday wording is wanted, so do not flag simplification that keeps the meaning. Fair rounding is fine ("about 30%" for 31.2%). Give "serious_issues" only when a reader could be misled.`;

export function summaryAsText(a: ArticleOutputType): string {
  return [
    `Headline (a question): ${a.title}`,
    `What this study found: ${a.finding}`,
    `One-line summary: ${a.summary}`,
    `Evidence rating: ${a.evidence}`,
    `Reason for the rating: ${a.evidence_reason}`,
    `Study type label: ${a.study_type}`,
    `Participants: ${a.participants}`,
    `Who was studied: ${a.population}`,
    `Duration: ${a.duration}`,
    `Funding: ${a.funding}`,
    `Conflicts of interest: ${a.conflicts}`,
    "Takeaways:",
    ...a.takeaways.map((t) => `- ${t}`),
    "",
    ...SECTIONS.flatMap((s) => [`## ${s.heading}`, String(a[s.key]), ""]),
  ].join("\n");
}

export async function checkSummary(
  client: Anthropic,
  source: { title: string; journal: string; year: number; abstract: string; fullText: string | null },
  summaryText: string,
): Promise<CheckResult> {
  const userContent = [
    "# Source study",
    `Title: ${source.title}`,
    `Journal: ${source.journal}, ${source.year}`,
    "",
    "## Abstract",
    source.abstract,
    source.fullText ? "\n## Full text (open access)\n" + source.fullText : "\n(Only the abstract is available. Claims must be supported by the abstract.)",
    "",
    "# Summary to check",
    summaryText,
  ].join("\n");

  const response = await client.messages.parse({
    model,
    max_tokens: 16000,
    output_config: { effort: "high", format: zodOutputFormat(CheckOutput) },
    system: [{ type: "text", text: CHECKER_PROMPT, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: userContent }],
  });
  recordUsage(model, response.usage);

  if (!response.parsed_output) {
    throw new Error(`Fact-check returned no result (stop_reason=${response.stop_reason})`);
  }
  return response.parsed_output;
}

/** The problems found, as a short list the writer can act on. */
export function describeIssues(check: CheckResult): string[] {
  const issues = check.claims
    .filter((c) => c.supported !== "yes")
    .map((c) => `"${c.claim}" (${c.supported === "no" ? "not supported" : "partly supported"}): ${c.note}`);
  if (!check.rating_fits) issues.push(`Evidence rating: ${check.rating_note}`);
  return issues;
}
