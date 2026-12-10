/**
 * Daily research pipeline.
 *
 *   npm run research                 # fetch, pick, summarise with Claude, write articles
 *   npm run research -- --dry-run    # fetch and rank only, no Claude calls, nothing written
 *   npm run research -- --max 1      # publish at most 1 article
 *   npm run research -- --topic sleep
 *
 * Every summary is written by one Claude call and then checked claim by claim
 * against the study by a second, independent call. A summary that fails is
 * rewritten once; if it fails again it is not published.
 *
 * Needs ANTHROPIC_API_KEY unless --dry-run.
 */
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { topics, type TopicSlug } from "../../src/content/topics";
import { defaultMaxArticles } from "./config";
import { basisOf, fetchOpenAccessFullText, searchTopic, type Candidate } from "./sources";
import { loadSeen, rankCandidates, saveSeen } from "./select";
import { renderMarkdown, slugify, summarise } from "./summarise";
import { accountProblemMessage, isAccountProblem, usageReport } from "./usage";
import { checkSummary, describeIssues, summaryAsText } from "./verify";

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const dryRun = process.argv.includes("--dry-run");
const maxArticles = Number(arg("max") ?? defaultMaxArticles);
const onlyTopic = arg("topic") as TopicSlug | undefined;
const today = new Date().toISOString().slice(0, 10);
/** A run of failures this long means something other than one bad paper is wrong. */
const MAX_FAILURES_IN_A_ROW = 3;

async function main() {
  const topicList = topics.filter((t) => !onlyTopic || t.slug === onlyTopic);
  console.log(`Searching ${topicList.length} topic(s)…`);

  const candidates: Candidate[] = [];
  for (const t of topicList) {
    try {
      const found = await searchTopic(t.slug);
      console.log(`  ${t.name}: ${found.length} recent studies`);
      candidates.push(...found);
    } catch (err) {
      console.error(`  ${t.name}: search failed: ${(err as Error).message}`);
    }
  }

  const seen = loadSeen();
  const ranked = rankCandidates(candidates, seen);
  console.log(`\n${ranked.length} new candidates after filtering. Top 10:`);
  for (const c of ranked.slice(0, 10)) {
    console.log(`  [${c.score}] ${c.topic} · ${c.journal} · PMID ${c.pmid}\n      ${c.title}\n      ${c.reasons.join(", ")}`);
  }

  if (dryRun) {
    console.log("\nDry run: nothing written.");
    return;
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("ANTHROPIC_API_KEY is not set. Use --dry-run to test without it.");
  }

  const client = new Anthropic();
  let published = 0;
  let failuresInARow = 0;

  for (const c of ranked) {
    if (published >= maxArticles) break;
    if (failuresInARow >= MAX_FAILURES_IN_A_ROW) {
      console.error(`\n${MAX_FAILURES_IN_A_ROW} studies in a row failed, so the run stops here. The cause is probably not the studies.`);
      break;
    }
    console.log(`\nSummarising PMID ${c.pmid}: ${c.title}`);
    try {
      const fullText = c.isOpenAccess && c.pmcid ? await fetchOpenAccessFullText(c.pmcid) : null;
      console.log(fullText ? `  using open-access full text (${fullText.length} chars)` : "  abstract only");

      let out = await summarise(client, c, fullText);
      // The AI answered, so whatever happens next is about this paper and not about the service.
      failuresInARow = 0;
      if (!out.suitable) {
        console.log(`  skipped: ${out.unsuitable_reason}`);
        seen[c.pmid] = { status: "skipped", date: today, reason: out.unsuitable_reason, title: c.title };
        continue;
      }

      // Second pass: an independent check of every claim against the study.
      const source = { title: c.title, journal: c.journal, year: c.year, abstract: c.abstract, fullText };
      let check = await checkSummary(client, source, summaryAsText(out));
      console.log(`  fact-check: ${check.overall}, ${check.claims.length} claims checked`);
      if (check.overall !== "accurate") {
        const issues = describeIssues(check);
        for (const i of issues) console.log(`    - ${i}`);
        out = await summarise(client, c, fullText, { draft: summaryAsText(out), issues });
        if (!out.suitable) {
          console.log(`  skipped after revision: ${out.unsuitable_reason}`);
          seen[c.pmid] = { status: "skipped", date: today, reason: out.unsuitable_reason, title: c.title };
          continue;
        }
        check = await checkSummary(client, source, summaryAsText(out));
        console.log(`  fact-check after rewrite: ${check.overall}, ${check.claims.length} claims checked`);
        if (check.overall === "serious_issues") {
          const reason = `Failed the accuracy check twice: ${describeIssues(check).join(" | ")}`;
          console.log(`  not published. ${reason}`);
          seen[c.pmid] = { status: "skipped", date: today, reason, title: c.title };
          continue;
        }
      }

      if (!out.title.trim().endsWith("?")) console.log(`  note: the headline is not a question: "${out.title}"`);
      let slug = slugify(out.title);
      if (fs.existsSync(path.join(ARTICLES_DIR, `${slug}.md`))) slug = `${slug}-${c.pmid}`;
      fs.writeFileSync(
        path.join(ARTICLES_DIR, `${slug}.md`),
        renderMarkdown(c, out, today, {
          basis: basisOf(fullText),
          check: { date: today, claims: check.claims.length },
        }),
      );
      seen[c.pmid] = { status: "published", date: today, slug, title: c.title };
      published++;
      console.log(`  published: /articles/${slug} (${out.evidence})`);
    } catch (err) {
      if (isAccountProblem(err)) {
        // The key is wrong or the account has no credit. Nothing we do per paper will help,
        // and we must not mark papers as used, so stop the whole run here.
        saveSeen(seen);
        console.log(usageReport());
        throw new Error(accountProblemMessage(err));
      }
      // Any other failure (network, rate limit, parse) is transient: log it and try the paper again another day.
      failuresInARow++;
      console.error(`  failed, will retry another day: ${(err as Error).message}`);
    }
  }

  saveSeen(seen);
  console.log(`\nDone. Published ${published} article(s).`);
  console.log(usageReport());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
