/**
 * Re-check summaries that are already on the site.
 *
 *   npm run recheck             # check every article that has no accuracy check yet
 *   npm run recheck -- --all    # check every article again
 *   npm run recheck -- --fix    # also rewrite the ones that fail
 *
 * For each article it fetches the study from Europe PMC and runs the same
 * independent fact-check the daily pipeline uses. Articles that pass get an
 * `accuracyCheck` stamp. Without --fix, articles with problems are left
 * untouched and the problems are printed. With --fix, the writer rewrites the
 * summary with the problems listed (up to two attempts), and the new version
 * replaces the old one only if it passes the check. The address and the
 * publication date stay the same, and a dated correction note is added so
 * readers can see that the summary changed.
 *
 * Needs ANTHROPIC_API_KEY.
 */
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import matter from "gray-matter";
import type { TopicSlug } from "../../src/content/topics";
import { basisOf, type Candidate, fetchByPmid, fetchOpenAccessFullText } from "./sources";
import { renderMarkdown, summarise } from "./summarise";
import { accountProblemMessage, isAccountProblem, usageReport } from "./usage";
import { checkSummary, describeIssues, summaryAsText } from "./verify";

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");
const all = process.argv.includes("--all");
const fix = process.argv.includes("--fix");
const today = new Date().toISOString().slice(0, 10);

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set.");
  const client = new Anthropic();
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".md"));
  let passed = 0;
  let flagged = 0;
  let rewritten = 0;

  for (const file of files) {
    const filePath = path.join(ARTICLES_DIR, file);
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);
    if (data.accuracyCheck && !all) continue;

    const pmid = String(data.source?.url ?? "").match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/)?.[1];
    console.log(`\n${file}`);
    if (!pmid) {
      console.log("  no PubMed link, cannot check automatically");
      continue;
    }

    try {
      const study = await fetchByPmid(pmid);
      if (!study) {
        console.log(`  PMID ${pmid}: no abstract found, cannot check automatically`);
        continue;
      }
      const fullText = study.isOpenAccess && study.pmcid ? await fetchOpenAccessFullText(study.pmcid) : null;
      const summaryText = [
        `Headline (a question): ${data.title}`,
        ...(data.finding ? [`What this study found: ${data.finding}`] : []),
        `One-line summary: ${data.summary}`,
        `Evidence rating: ${data.evidence}`,
        ...(data.evidenceReason ? [`Reason for the rating: ${data.evidenceReason}`] : []),
        `Study type label: ${data.studyType}`,
        ...Object.entries((data.study ?? {}) as Record<string, string>)
          .filter(([k]) => k !== "basis")
          .map(([k, v]) => `Study fact, ${k}: ${v}`),
        "Takeaways:",
        ...((data.takeaways ?? []) as string[]).map((t) => `- ${t}`),
        "",
        content.trim(),
      ].join("\n");

      const check = await checkSummary(client, { ...study, fullText }, summaryText);
      console.log(`  ${check.overall}, ${check.claims.length} claims checked${fullText ? " against the full text" : " against the abstract"}`);

      if (check.overall === "accurate") {
        // Add or replace the stamp without touching the rest of the file.
        const withoutOld = raw.replace(/\naccuracyCheck:\n(?:  .*\n)+/, "\n");
        const stamp = `accuracyCheck:\n  date: "${today}"\n  claims: ${check.claims.length}\n`;
        const end = withoutOld.indexOf("\n---", 4);
        fs.writeFileSync(filePath, withoutOld.slice(0, end + 1) + stamp + withoutOld.slice(end + 1));
        passed++;
        continue;
      }

      const issues = describeIssues(check);
      for (const issue of issues) console.log(`    - ${issue}`);
      if (!fix) {
        flagged++;
        continue;
      }

      // Rewrite with the problems listed, then check the new version. Two attempts.
      const candidate: Candidate = {
        topic: data.topic as TopicSlug,
        pmid,
        pmcid: study.pmcid,
        title: study.title,
        abstract: study.abstract,
        journal: study.journal,
        year: study.year || Number(data.source?.year) || 0,
        doi: study.doi ?? (data.source?.doi ? String(data.source.doi) : undefined),
        publishedDate: study.publishedDate ?? String(data.source?.published ?? ""),
        pubTypes: [],
        isOpenAccess: study.isOpenAccess,
        authors: study.authors ?? String(data.source?.authors ?? ""),
        pubmedUrl: String(data.source.url),
      };
      let draft = summaryText;
      let problems = issues;
      let replaced = false;
      for (let attempt = 1; attempt <= 2 && !replaced; attempt++) {
        const out = await summarise(client, candidate, fullText, { draft, issues: problems });
        if (!out.suitable) {
          console.log(`  rewrite ${attempt}: the writer judged the study unsuitable: ${out.unsuitable_reason}`);
          break;
        }
        const again = await checkSummary(client, { ...study, fullText }, summaryAsText(out));
        console.log(`  rewrite ${attempt}: ${again.overall}, ${again.claims.length} claims checked`);
        if (again.overall !== "serious_issues") {
          // Small remarks do not block a rewrite, but print them so a person can read them.
          for (const issue of describeIssues(again)) console.log(`      remaining: ${issue}`);
          const earlier = Array.isArray(data.corrections) ? data.corrections : [];
          const note = {
            date: today,
            note: "This summary was rewritten after our accuracy check flagged parts of the earlier version: details that could not be confirmed from the study, or advice that went further than the study did.",
          };
          fs.writeFileSync(
            filePath,
            renderMarkdown(candidate, out, String(data.date), {
              basis: basisOf(fullText),
              check: { date: today, claims: again.claims.length },
              corrections: [...earlier, note],
            }),
          );
          replaced = true;
        } else {
          draft = summaryAsText(out);
          problems = describeIssues(again);
          for (const issue of problems) console.log(`      - ${issue}`);
        }
      }
      if (replaced) rewritten++;
      else flagged++;
    } catch (err) {
      if (isAccountProblem(err)) {
        console.log(usageReport());
        throw new Error(accountProblemMessage(err));
      }
      console.error(`  failed: ${(err as Error).message}`);
    }
  }

  console.log(`\nDone. ${passed} passed as they were, ${rewritten} rewritten and passed, ${flagged} still need a person to look at them.`);
  console.log(usageReport());
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
