/**
 * Re-check summaries that are already on the site.
 *
 *   npm run recheck             # check every article that has no accuracy check yet
 *   npm run recheck -- --all    # check every article again
 *
 * For each article it fetches the study from Europe PMC and runs the same
 * independent fact-check the daily pipeline uses. Articles that pass get an
 * `accuracyCheck` stamp. Articles with problems are left untouched and the
 * problems are printed, so a person can fix them.
 *
 * Needs ANTHROPIC_API_KEY.
 */
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import matter from "gray-matter";
import { fetchByPmid, fetchOpenAccessFullText } from "./sources";
import { checkSummary, describeIssues } from "./verify";

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");
const all = process.argv.includes("--all");
const today = new Date().toISOString().slice(0, 10);

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set.");
  const client = new Anthropic();
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".md"));
  let passed = 0;
  let flagged = 0;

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
        `Headline: ${data.title}`,
        `One-line summary: ${data.summary}`,
        `Evidence rating: ${data.evidence}`,
        `Study type label: ${data.studyType}`,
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
      } else {
        flagged++;
        for (const issue of describeIssues(check)) console.log(`    - ${issue}`);
      }
    } catch (err) {
      if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) {
        throw new Error(`Anthropic rejected the API key (${err.status}). Check the ANTHROPIC_API_KEY secret.`);
      }
      console.error(`  failed: ${(err as Error).message}`);
    }
  }

  console.log(`\nDone. ${passed} passed and stamped, ${flagged} need a person to look at them.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
