import fs from "node:fs";
import path from "node:path";
import { favouriteJournals } from "./config";
import type { Candidate } from "./sources";

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");
const SEEN_FILE = path.join(process.cwd(), "src", "content", "seen.json");

export type SeenEntry = {
  status: "published" | "skipped" | "failed";
  date: string;
  slug?: string;
  reason?: string;
  title?: string;
};

export type SeenRegistry = Record<string, SeenEntry>;

export function loadSeen(): SeenRegistry {
  if (!fs.existsSync(SEEN_FILE)) return {};
  return JSON.parse(fs.readFileSync(SEEN_FILE, "utf8")) as SeenRegistry;
}

export function saveSeen(seen: SeenRegistry): void {
  const sorted = Object.fromEntries(Object.entries(seen).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(SEEN_FILE, JSON.stringify(sorted, null, 2) + "\n");
}

/** PMIDs already linked from published articles (covers hand-written ones too). */
export function publishedPmids(): Set<string> {
  const pmids = new Set<string>();
  if (!fs.existsSync(ARTICLES_DIR)) return pmids;
  for (const file of fs.readdirSync(ARTICLES_DIR)) {
    if (!file.endsWith(".md")) continue;
    const text = fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8");
    for (const m of text.matchAll(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d+)/g)) pmids.add(m[1]);
  }
  return pmids;
}

/** Count of published articles per topic, so we can favour thin topics. */
export function articleCountsByTopic(): Record<string, number> {
  const counts: Record<string, number> = {};
  if (!fs.existsSync(ARTICLES_DIR)) return counts;
  for (const file of fs.readdirSync(ARTICLES_DIR)) {
    if (!file.endsWith(".md")) continue;
    const text = fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8");
    const m = text.match(/^topic:\s*(\S+)/m);
    if (m) counts[m[1]] = (counts[m[1]] ?? 0) + 1;
  }
  return counts;
}

const EXCLUDE_PATTERNS = [
  /\b(mice|mouse|murine|rats?|rodents?|zebrafish|drosophila|in vitro|cell line|porcine|canine|pre-?clinical)\b/i,
  /\bcase report\b/i,
  /\bcorrigendum|erratum|retract/i,
  /\beditorial\b|\bcommentary\b|\bletter to the editor\b/i,
];

/**
 * A study plan published before any results exist. The bare word "protocol" is
 * not enough: finished trials often describe their "training protocol".
 */
const STUDY_PLAN_TITLE =
  /\b(study|trial|review|research|meta-analysis|rct) protocol\b|\bprotocol (for|of) (a|an|the)\b|\bprotocol\s*$|:\s*(a |the )?(study |trial )?protocol\b|\brationale and design\b|\bdesign and rationale\b/i;
const STUDY_PLAN_ABSTRACT =
  /\b(study|trial|review) protocol\b|\bthis protocol\b|\bwill be (randomi[sz]ed|recruited|enrolled|randomly (assigned|allocated))\b/i;

/** Collections of conference abstracts and the like, which are not one study. */
const NOT_A_STUDY_TITLE =
  /\babstract supplement\b|\b(meeting|conference|congress|poster|oral) abstracts?\b|^abstracts?\b|\bproceedings of\b/i;

/** Clinical framing in the title: strong sign it isn't everyday-health reading. */
const CLINICAL_TITLE =
  /\b(patients?|surgery|surgical|post-?operative|rehabilitation|cancer|chemotherapy|tumou?r|stroke|infarction|PCI|resynchroni[sz]ation|heart failure|transplant|dialysis|ICU|multiple sclerosis|parkinson|palsy|schizophrenia|bipolar|epilepsy|autism|apn(o)?ea|pharmacolog\w*|drug|gene|genom\w*|genetic|biomarkers?|machine learning|deep learning|artificial intelligence|prediction|children|adolescents?|pregnan\w*|infants?|neonatal|injur\w*|fracture|pain|osteoarthritis|wound|cost-\w+|cost effectiveness|economic|workers|caregivers|nurses|staff|air pollution|diabetes mellitus|type [12] diabetes|liver disease|steatotic|kidney disease|lung disease|pulmonary|COPD|asthma|HIV|arthritis|fibromyalgia|herniation|polycystic|depressive disorder|PTSD)\b/i;

/** Everyday-health framing in the title: food, movement, sleep, supplements. */
const LIFESTYLE_TITLE =
  /\b(diet\w*|nutrition\w*|foods?|eating|intake|exercise|training|physical activity|walking|running|sleep\w*|protein|supplement\w*|creatine|caffeine|coffee|fasting|meals?|vegetables?|fruits?|fib(re|er)|olive oil|nuts|mediterranean|plant-based|omega-3|vitamin\w*|magnesium|steps|napping|insomnia|circadian|aerobic|endurance|interval|HIIT|cycling|yoga|tai chi|meditation|mindfulness|breath\w*|sauna|weight loss|calori\w*|energy restriction|low-carbohydrate|ketogenic|probiotics?|fish oil|ultra-processed|whole grains?|sedentary|fitness|strength)\b/i;

export function scoreCandidate(c: Candidate): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;
  const haystack = `${c.title} ${c.abstract.slice(0, 600)}`;

  for (const re of EXCLUDE_PATTERNS) {
    if (re.test(haystack)) return { score: -100, reasons: [`excluded: matches ${re}`] };
  }
  if (
    STUDY_PLAN_TITLE.test(c.title) ||
    STUDY_PLAN_ABSTRACT.test(c.abstract.slice(0, 600)) ||
    c.pubTypes.some((t) => /protocol/i.test(t))
  ) {
    return { score: -100, reasons: ["excluded: a study plan with no results yet"] };
  }
  if (NOT_A_STUDY_TITLE.test(c.title)) {
    return { score: -100, reasons: ["excluded: a collection of abstracts, not one study"] };
  }
  if (CLINICAL_TITLE.test(c.title)) {
    return { score: -100, reasons: ["excluded: clinical title"] };
  }
  if (LIFESTYLE_TITLE.test(c.title)) {
    score += 2;
    reasons.push("everyday-health focus");
  } else {
    score -= 2;
    reasons.push("no food/exercise/sleep word in title");
  }

  if (c.pubTypes.some((t) => /meta-analysis/i.test(t))) {
    score += 4;
    reasons.push("meta-analysis");
  } else if (c.pubTypes.some((t) => /systematic review/i.test(t))) {
    score += 3;
    reasons.push("systematic review");
  } else if (c.pubTypes.some((t) => /randomized controlled trial/i.test(t))) {
    score += 2;
    reasons.push("RCT");
  }

  if (c.isOpenAccess) {
    score += 1;
    reasons.push("open access");
  }
  if (favouriteJournals.some((j) => c.journal.toLowerCase() === j.toLowerCase())) {
    score += 1;
    reasons.push("favourite journal");
  }
  if (c.abstract.length > 800) {
    score += 1;
    reasons.push("detailed abstract");
  }
  if (/\b(adults?|men|women|participants|older|athletes|children|patients)\b/i.test(haystack)) {
    score += 1;
    reasons.push("human study");
  }
  if (/\bumbrella review\b/i.test(haystack)) {
    score += 1;
    reasons.push("umbrella review");
  }

  return { score, reasons };
}

export type Ranked = Candidate & { score: number; reasons: string[] };

/**
 * Rank candidates: filter out anything already seen, score the rest, and
 * interleave topics so that thin topics get filled first.
 */
export function rankCandidates(all: Candidate[], seen: SeenRegistry): Ranked[] {
  const done = publishedPmids();
  const counts = articleCountsByTopic();

  // The same paper can match several topic searches; file it under the section
  // that has the fewest summaries so far, so new sections fill up.
  const thinFirst = [...all].sort((a, b) => (counts[a.topic] ?? 0) - (counts[b.topic] ?? 0));
  const unique = new Map<string, Candidate>();
  for (const c of thinFirst) if (!unique.has(c.pmid)) unique.set(c.pmid, c);

  const scored = [...unique.values()]
    .filter((c) => !done.has(c.pmid) && !seen[c.pmid])
    .map((c) => ({ ...c, ...scoreCandidate(c) }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score);

  // Group by topic, then round-robin starting with the topic that has fewest articles.
  const byTopic = new Map<string, Ranked[]>();
  for (const c of scored) byTopic.set(c.topic, [...(byTopic.get(c.topic) ?? []), c]);
  const topicOrder = [...byTopic.keys()].sort((a, b) => (counts[a] ?? 0) - (counts[b] ?? 0));

  const out: Ranked[] = [];
  let remaining = true;
  while (remaining) {
    remaining = false;
    for (const t of topicOrder) {
      const next = byTopic.get(t)?.shift();
      if (next) {
        out.push(next);
        remaining = true;
      }
    }
  }
  return out;
}
