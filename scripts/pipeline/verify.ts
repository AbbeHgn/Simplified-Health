import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { model } from "./config";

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
  rating_fits: z.boolean().describe("Does the evidence rating match the study design and size under the site's rules?"),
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
4. Check the evidence rating against these rules. strong: large randomised trials, or a meta-analysis of many good studies pointing the same way. moderate: good studies but fewer, mostly observational, or a meta-analysis of mostly small or inconsistent studies. early: a small or single study, or a pilot. mixed: studies disagree, or a well-run trial did not confirm earlier hopes.

Be strict but fair. Plain everyday wording is wanted, so do not flag simplification that keeps the meaning. Fair rounding is fine ("about 30%" for 31.2%). Give "serious_issues" only when a reader could be misled.`;

export function summaryAsText(a: {
  title: string;
  summary: string;
  evidence: string;
  study_type: string;
  takeaways: string[];
  what_they_studied: string;
  what_they_found: string;
  how_strong: string;
  what_it_means: string;
}): string {
  return [
    `Headline: ${a.title}`,
    `One-line summary: ${a.summary}`,
    `Evidence rating: ${a.evidence}`,
    `Study type label: ${a.study_type}`,
    "Takeaways:",
    ...a.takeaways.map((t) => `- ${t}`),
    "",
    "## What they studied",
    a.what_they_studied,
    "",
    "## What they found",
    a.what_they_found,
    "",
    "## How strong is this evidence?",
    a.how_strong,
    "",
    "## What it means for you",
    a.what_it_means,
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
