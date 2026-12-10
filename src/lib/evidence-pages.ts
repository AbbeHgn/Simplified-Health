import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { site } from "./site";

/**
 * Consensus pages and myth pages. Both sum up several sources, so they carry
 * more risk than a summary of one study. Two rules follow from that:
 *
 *  1. A page is only shown on the site once a named person has read it against
 *     its sources and that is recorded in the file (`reviewed`). The daily
 *     pipeline cannot write that field. Until then the file is a draft that
 *     lives in the repository and nowhere else.
 *  2. Every statement about the research must point at one or more listed
 *     sources, and every listed source must be used. A page that breaks a
 *     rule below is not shown, reviewed or not.
 */

export type PageKind = "consensus" | "myth";

export const sourceKinds = {
  "meta-analysis": "Meta-analysis",
  "systematic-review": "Systematic review",
  guideline: "Guideline or expert report",
  "position-paper": "Position paper",
  trial: "Randomised trial",
  observational: "Observational study",
} as const;

export type SourceKind = keyof typeof sourceKinds;

export type EvidenceSource = {
  /** Short handle used inside the file, such as "morton2018" */
  id: string;
  citation: string;
  url: string;
  kind: SourceKind;
  /** ISO date the source's own record or page was opened and compared with what we say about it */
  checked: string;
  /** What we read from: "abstract", "full text" or "summary pages" */
  read: string;
};

/** One statement, with the sources it rests on. */
export type Point = { text: string; sources: string[] };

export type Verdict = "supported" | "mostly-unsupported" | "partially-true" | "context-dependent" | "insufficient";

export const verdicts: Record<Verdict, { label: string; meaning: string; tone: string }> = {
  supported: {
    label: "Supported by evidence",
    meaning: "The research we list points clearly this way.",
    tone: "ev-strong",
  },
  "mostly-unsupported": {
    label: "Mostly unsupported",
    meaning: "The research we list mostly points the other way.",
    tone: "ev-limited",
  },
  "partially-true": {
    label: "Partially true",
    meaning: "Part of the claim holds up and part of it does not.",
    tone: "ev-moderate",
  },
  "context-dependent": {
    label: "Context-dependent",
    meaning: "The answer changes with who you are or what you are aiming for.",
    tone: "ev-mixed",
  },
  insufficient: {
    label: "Insufficient evidence",
    meaning: "There is not enough good research to say either way.",
    tone: "ev-insufficient",
  },
};

type Common = {
  slug: string;
  title: string;
  /** One or two sentences for cards and search results */
  summary: string;
  /** ISO date the draft was written */
  drafted: string;
  /** A named person read the page against its sources */
  reviewed?: { by: string; date: string };
  /** A person with relevant professional training reviewed it */
  expertReviewed?: { by: string; credentials: string; date: string };
  sources: EvidenceSource[];
  /** Slugs of research summaries on this site */
  related: string[];
  corrections: { date: string; note: string }[];
};

export type ConsensusPage = Common & {
  kind: "consensus";
  /** What the research as a whole suggests, in a short paragraph */
  overall: Point;
  strong: Point[];
  uncertain: Point[];
  /** May be empty: we do not invent a disagreement to fill the heading */
  disagree: Point[];
  practical: Point[];
  /** Groups the general picture may not fit */
  exceptions: Point[];
};

export type MythPage = Common & {
  kind: "myth";
  verdict: Verdict;
  /** The short answer, two or three sentences */
  answer: Point;
  /** What the research shows, point by point */
  evidence: Point[];
  /** What the listed research cannot tell us */
  limits: string[];
};

export type EvidencePage = ConsensusPage | MythPage;

export type LoadedPage = {
  page: EvidencePage;
  /** Rule breaks. A page with any is never shown. */
  problems: string[];
  /** True only when a person's review is on record and no rule is broken */
  published: boolean;
};

/** People whose review counts. A name that is not here cannot publish a page. */
export const knownReviewers: string[] = [site.owner];

const ISO = /^\d{4}-\d{2}-\d{2}$/;

const text = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

function point(v: unknown): Point {
  if (v && typeof v === "object") {
    const o = v as { text?: unknown; sources?: unknown };
    return {
      text: text(o.text),
      sources: Array.isArray(o.sources) ? o.sources.map(text).filter(Boolean) : [],
    };
  }
  return { text: text(v), sources: [] };
}

const points = (v: unknown): Point[] => (Array.isArray(v) ? v.map(point) : []);

function isoDate(v: unknown): string {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return text(v);
}

/** Reads one file's front matter into a page. It does not judge it: see `checkPage`. */
export function parsePage(kind: PageKind, slug: string, raw: string): EvidencePage {
  const { data } = matter(raw);
  const reviewed =
    data.reviewed && typeof data.reviewed === "object"
      ? { by: text(data.reviewed.by), date: isoDate(data.reviewed.date) }
      : undefined;
  const expertReviewed =
    data.expertReviewed && typeof data.expertReviewed === "object"
      ? {
          by: text(data.expertReviewed.by),
          credentials: text(data.expertReviewed.credentials),
          date: isoDate(data.expertReviewed.date),
        }
      : undefined;
  const common: Common = {
    slug,
    title: text(data.title),
    summary: text(data.summary),
    drafted: isoDate(data.drafted),
    ...(reviewed ? { reviewed } : {}),
    ...(expertReviewed ? { expertReviewed } : {}),
    sources: (Array.isArray(data.sources) ? data.sources : []).map((s: Record<string, unknown>) => ({
      id: text(s?.id),
      citation: text(s?.citation),
      url: text(s?.url),
      kind: text(s?.kind) as SourceKind,
      checked: isoDate(s?.checked),
      read: text(s?.read),
    })),
    related: Array.isArray(data.related) ? data.related.map(text).filter(Boolean) : [],
    corrections: (Array.isArray(data.corrections) ? data.corrections : []).map((c: Record<string, unknown>) => ({
      date: isoDate(c?.date),
      note: text(c?.note),
    })),
  };
  if (kind === "consensus") {
    return {
      ...common,
      kind,
      overall: point(data.overall),
      strong: points(data.strong),
      uncertain: points(data.uncertain),
      disagree: points(data.disagree),
      practical: points(data.practical),
      exceptions: points(data.exceptions),
    };
  }
  return {
    ...common,
    kind,
    verdict: text(data.verdict) as Verdict,
    answer: point(data.answer),
    evidence: points(data.evidence),
    limits: Array.isArray(data.limits) ? data.limits.map(text).filter(Boolean) : [],
  };
}

/** Every statement on a page that has to rest on a source, with a name for error messages. */
export function citedPoints(page: EvidencePage): { where: string; point: Point }[] {
  const list = (where: string, items: Point[]) => items.map((p, i) => ({ where: `${where} ${i + 1}`, point: p }));
  if (page.kind === "consensus") {
    return [
      { where: "overall", point: page.overall },
      ...list("strong", page.strong),
      ...list("uncertain", page.uncertain),
      ...list("disagree", page.disagree),
      ...list("practical", page.practical),
      ...list("exceptions", page.exceptions),
    ];
  }
  return [{ where: "answer", point: page.answer }, ...list("evidence", page.evidence)];
}

/**
 * The rules a page must meet before it can be shown. Returns one line per
 * broken rule. A missing review is not a broken rule: it makes the page a draft.
 */
export function checkPage(page: EvidencePage, articleSlugs: readonly string[]): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, message: string) => {
    if (!ok) problems.push(message);
  };

  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(page.slug), "the file name must be lower-case words joined by hyphens");
  need(page.title.length > 0, "title is missing");
  need(page.summary.length > 0, "summary is missing");
  need(ISO.test(page.drafted), "drafted must be a date such as 2026-12-10");

  /* Sources */
  const ids = page.sources.map((s) => s.id);
  need(new Set(ids).size === ids.length, "two sources share an id");
  for (const s of page.sources) {
    const name = s.id || "(source without id)";
    need(/^[a-z0-9-]+$/.test(s.id), `${name}: id must be lower-case letters, digits or hyphens`);
    need(s.citation.length > 20, `${name}: citation is missing or too short`);
    need(/^https:\/\/[^\s]+$/.test(s.url), `${name}: url must be an https address`);
    need(s.kind in sourceKinds, `${name}: kind must be one of ${Object.keys(sourceKinds).join(", ")}`);
    need(ISO.test(s.checked), `${name}: checked must be the date the source was opened and compared`);
    need(s.read.length > 0, `${name}: read must say what was read (abstract, full text ...)`);
  }
  const pooled = page.sources.filter((s) => s.kind === "meta-analysis" || s.kind === "systematic-review").length;
  if (page.kind === "consensus") {
    need(page.sources.length >= 2, "a consensus page needs at least two sources");
    need(pooled >= 1, "a consensus page needs at least one systematic review or meta-analysis");
  } else {
    need(page.sources.length >= 1, "a myth page needs at least one source");
  }

  /* Statements and their sources */
  const used = new Set<string>();
  for (const { where, point: p } of citedPoints(page)) {
    need(p.text.length > 0, `${where}: text is missing`);
    need(p.sources.length > 0, `${where}: names no source`);
    for (const id of p.sources) {
      need(ids.includes(id), `${where}: source "${id}" is not in the source list`);
      used.add(id);
    }
  }
  for (const id of ids) need(used.has(id), `source "${id}" is listed but no statement uses it`);

  if (page.kind === "consensus") {
    need(page.overall.text.length > 0, "overall is missing");
    need(page.strong.length > 0, "strong: say where the evidence is strong, or do not write the page yet");
    need(page.uncertain.length > 0, "uncertain: every topic has open questions, list at least one");
    need(page.practical.length > 0, "practical is missing");
    need(page.exceptions.length > 0, "exceptions: name at least one group the picture may not fit");
  } else {
    need(page.verdict in verdicts, `verdict must be one of ${Object.keys(verdicts).join(", ")}`);
    need(page.title.trim().endsWith("?"), "a myth page's title is the question people ask, ending in a question mark");
    need(page.evidence.length > 0, "evidence is missing");
    need(page.limits.length > 0, "limits: say what the listed research cannot tell us");
  }

  for (const slug of page.related) {
    need(articleSlugs.includes(slug), `related: there is no summary called "${slug}"`);
  }
  for (const c of page.corrections) {
    need(ISO.test(c.date) && c.note.length > 0, "each correction needs a date and a note");
  }

  /* Review records. A badge can only come from a complete record by a known person. */
  if (page.reviewed) {
    need(page.reviewed.by.length > 0 && ISO.test(page.reviewed.date), "reviewed needs a name and a date");
    need(knownReviewers.includes(page.reviewed.by), `reviewed.by "${page.reviewed.by}" is not a known reviewer`);
    need(!ISO.test(page.reviewed.date) || page.reviewed.date >= page.drafted, "reviewed.date is before the draft was written");
    for (const s of page.sources) {
      need(
        !ISO.test(page.reviewed.date) || !ISO.test(s.checked) || s.checked <= page.reviewed.date,
        `${s.id}: checked after the review date, so the review did not cover it`,
      );
    }
  }
  if (page.expertReviewed) {
    need(Boolean(page.reviewed), "expertReviewed without reviewed");
    need(
      page.expertReviewed.by.length > 0 && page.expertReviewed.credentials.length > 0 && ISO.test(page.expertReviewed.date),
      "expertReviewed needs a name, credentials and a date",
    );
  }

  return problems;
}

/** The date shown as "last reviewed": the latest review on record. */
export function lastReviewed(page: EvidencePage): string | undefined {
  const dates = [page.reviewed?.date, page.expertReviewed?.date].filter((d): d is string => Boolean(d));
  return dates.sort().at(-1);
}

const CONSENSUS_DIR = path.join(process.cwd(), "src", "content", "consensus");
const MYTHS_DIR = path.join(process.cwd(), "src", "content", "myths");
const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");

type RawFile = { slug: string; raw: string };

const isMarkdown = (f: string) => f.endsWith(".md");
const slugOf = (f: string) => f.replace(/\.md$/, "");

/* Each folder is read by its own fixed path, so the build only bundles these folders. */
function consensusFiles(): RawFile[] {
  return fs
    .readdirSync(CONSENSUS_DIR)
    .filter(isMarkdown)
    .sort()
    .map((f) => ({ slug: slugOf(f), raw: fs.readFileSync(path.join(CONSENSUS_DIR, f), "utf8") }));
}

function mythFiles(): RawFile[] {
  return fs
    .readdirSync(MYTHS_DIR)
    .filter(isMarkdown)
    .sort()
    .map((f) => ({ slug: slugOf(f), raw: fs.readFileSync(path.join(MYTHS_DIR, f), "utf8") }));
}

function articleSlugs(): string[] {
  return fs.readdirSync(ARTICLES_DIR).filter(isMarkdown).map(slugOf);
}

/** Every file of one kind, drafts included, each with its rule breaks. For tests and tooling. */
export function loadPages(kind: PageKind): LoadedPage[] {
  const slugs = articleSlugs();
  const files = kind === "consensus" ? consensusFiles() : mythFiles();
  return files.map(({ slug, raw }) => {
    const page = parsePage(kind, slug, raw);
    const problems = checkPage(page, slugs);
    return { page, problems, published: problems.length === 0 && Boolean(page.reviewed) };
  });
}

/** Only pages a person has reviewed and that break no rule. This is all the site ever shows. */
export function getPublishedConsensus(): ConsensusPage[] {
  return loadPages("consensus")
    .filter((l) => l.published)
    .map((l) => l.page as ConsensusPage);
}

export function getPublishedMyths(): MythPage[] {
  return loadPages("myth")
    .filter((l) => l.published)
    .map((l) => l.page as MythPage);
}

/** Used where a route needs a parameter although nothing is published yet. */
export const NOTHING_PUBLISHED = "nothing-published-yet";
