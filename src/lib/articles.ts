import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";
import { topics, type Topic, type TopicSlug } from "@/content/topics";
import { normaliseEvidence, type Evidence } from "./article-format";
import { numbersMissingFrom, parseChart, type StudyChart } from "./charts";
import { lastUpdated, lastVerified, reviewStage, type ReviewFacts, type WorkflowStage } from "./editorial";

export { evidenceLabel, formatDate } from "./article-format";
export type { Evidence } from "./article-format";

export type StudySource = {
  title: string;
  journal: string;
  year: number;
  /** Link to the study's record on PubMed */
  url: string;
  doi?: string;
  /** ISO date the study was first published, from the Europe PMC record */
  published?: string;
  authors?: string;
  /** True when anyone can read the full paper for free */
  openAccess?: boolean;
};

/** Facts about the study. Each is only shown when it was recorded from the paper. */
export type StudyFacts = {
  /** What the writer could read: the paper's text, the first part of a very long one, or only the abstract */
  basis?: "full-text" | "full-text-cut" | "abstract";
  /** True when the paper's tables were part of the text that was read */
  tables?: boolean;
  participants?: string;
  population?: string;
  duration?: string;
  funding?: string;
  conflicts?: string;
};

export type Article = ReviewFacts & {
  slug: string;
  /** The question the study speaks to, as a short headline */
  title: string;
  /** One line on what this particular study found */
  finding?: string;
  /** One or two sentences, in plain words */
  summary: string;
  topic: TopicSlug;
  /** ISO date the summary was published on this site */
  date: string;
  /** ISO date the text last changed, if it has */
  updated?: string;
  /** ISO date of the latest check against the study, by AI or a person */
  verified?: string;
  evidence: Evidence;
  /** Why the summary has this rating, in a sentence or two */
  evidenceReason?: string;
  /** The section of the text that explains the rating, when there is one */
  evidenceSectionId?: string;
  studyType: string;
  source: StudySource;
  study: StudyFacts;
  /** Glossary slugs used in this article */
  terms: string[];
  /** Short list of practical takeaways */
  takeaways: string[];
  stage: WorkflowStage;
  /** Rough reading time in minutes, from the actual word count */
  readingMinutes: number;
  /** Section headings, for the table of contents */
  headings: { id: string; text: string }[];
  bodyHtml: string;
  /** Charts of the study's own numbers. Only charts that pass every check are kept. */
  charts: StudyChart[];
};

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");

function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Markdown to HTML. The text is written by an AI model from papers we do not
 * control, so it is treated as untrusted: raw HTML and images are dropped, and
 * a link is only kept when it is an ordinary web, mail or in-site address.
 */
export function renderBody(markdown: string): { html: string; headings: { id: string; text: string }[] } {
  const headings: { id: string; text: string }[] = [];
  const md = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        if (depth !== 2) return `<h${depth}>${inner}</h${depth}>\n`;
        const text = inner.replace(/<[^>]+>/g, "");
        const id = headingId(text);
        headings.push({ id, text });
        return `<h2 id="${id}">${inner}</h2>\n`;
      },
      // Summaries are plain markdown. Anything that looks like HTML is not rendered.
      html() {
        return "";
      },
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens);
        const url = href.trim();
        const outside = /^https?:\/\//i.test(url);
        if (!outside && !/^(mailto:|\/(?!\/)|#)/i.test(url)) return text;
        return outside
          ? `<a href="${escapeAttr(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`
          : `<a href="${escapeAttr(url)}">${text}</a>`;
      },
      image({ text }) {
        return escapeAttr(text);
      },
    },
  });
  return { html: md.parse(markdown, { async: false }) as string, headings };
}

const str = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);

function parseArticle(filename: string): Article | null {
  const slug = filename.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(ARTICLES_DIR, filename), "utf8");
  const { data, content } = matter(raw);
  if (data.status === "draft") return null;

  const { html, headings } = renderBody(content);
  const takeaways: string[] = data.takeaways ?? [];
  const words = `${data.summary} ${takeaways.join(" ")} ${content}`.split(/\s+/).filter(Boolean).length;

  const facts: ReviewFacts = {
    generated: data.generated === true,
    accuracyCheck: data.accuracyCheck,
    reviewed: data.reviewed?.by && data.reviewed?.date ? data.reviewed : undefined,
    expertReviewed:
      data.expertReviewed?.by && data.expertReviewed?.credentials && data.expertReviewed?.date
        ? data.expertReviewed
        : undefined,
    correctionRequired: str(data.correctionRequired),
    corrections: Array.isArray(data.corrections) ? data.corrections : [],
  };

  const study = (data.study ?? {}) as Record<string, unknown>;

  return {
    ...facts,
    slug,
    title: data.title,
    finding: str(data.finding),
    summary: data.summary,
    topic: data.topic,
    date: data.date,
    updated: lastUpdated(facts),
    verified: lastVerified(facts),
    evidence: normaliseEvidence(data.evidence),
    evidenceReason: str(data.evidenceReason),
    evidenceSectionId: headings.find((h) => /how strong|how sure/i.test(h.text))?.id,
    studyType: data.studyType,
    source: {
      title: data.source.title,
      journal: data.source.journal,
      year: Number(data.source.year),
      url: data.source.url,
      doi: str(data.source.doi),
      published: str(data.source.published),
      authors: str(data.source.authors),
      openAccess: typeof data.source.openAccess === "boolean" ? data.source.openAccess : undefined,
    },
    study: {
      basis:
        study.basis === "full-text" || study.basis === "full-text-cut" || study.basis === "abstract"
          ? study.basis
          : undefined,
      tables: study.tables === true,
      participants: str(study.participants),
      population: str(study.population),
      duration: str(study.duration),
      funding: str(study.funding),
      conflicts: str(study.conflicts),
    },
    terms: data.terms ?? [],
    takeaways,
    stage: reviewStage(facts),
    readingMinutes: Math.max(1, Math.round(words / 220)),
    headings,
    bodyHtml: html,
    charts: (Array.isArray(data.charts) ? data.charts : [])
      .map(parseChart)
      .flatMap((result) => ("chart" in result ? [result.chart] : []))
      // A chart may only show numbers that the checked text of the summary also states.
      .filter((chart) => numbersMissingFrom(chart, content).length === 0),
  };
}

let cache: Article[] | null = null;

export function getAllArticles(): Article[] {
  if (cache) return cache;
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".md"));
  cache = files
    .map(parseArticle)
    .filter((a): a is Article => a !== null)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)));
  return cache;
}

export function getArticle(slug: string): Article | undefined {
  return getAllArticles().find((a) => a.slug === slug);
}

export function getArticlesByTopic(topic: TopicSlug): Article[] {
  return getAllArticles().filter((a) => a.topic === topic);
}

/** Topics that have at least one summary. Empty ones stay out of menus until they do. */
export function getActiveTopics(): (Topic & { count: number })[] {
  return topics
    .map((t) => ({ ...t, count: getArticlesByTopic(t.slug).length }))
    .filter((t) => t.count > 0);
}

/**
 * Related summaries: same topic first, then other topics that share glossary
 * terms with this one. Newest first within each group.
 */
export function getRelatedArticles(article: Article, limit = 3): Article[] {
  const others = getAllArticles().filter((a) => a.slug !== article.slug);
  const sameTopic = others.filter((a) => a.topic === article.topic);
  const sharedTerms = others
    .filter((a) => a.topic !== article.topic)
    .map((a) => ({ a, shared: a.terms.filter((t) => article.terms.includes(t)).length }))
    .filter((x) => x.shared > 0)
    .sort((x, y) => y.shared - x.shared)
    .map((x) => x.a);
  return [...sameTopic, ...sharedTerms].slice(0, limit);
}

/** The parts of an article a card needs. Small enough to hand to the browser. */
export type ArticleCardData = Pick<
  Article,
  "slug" | "title" | "summary" | "topic" | "date" | "evidence" | "studyType" | "readingMinutes"
> & { sourceYear: number; journal: string };

export function toCardData(a: Article): ArticleCardData {
  return {
    slug: a.slug,
    title: a.title,
    summary: a.summary,
    topic: a.topic,
    date: a.date,
    evidence: a.evidence,
    studyType: a.studyType,
    readingMinutes: a.readingMinutes,
    sourceYear: a.source.year,
    journal: a.source.journal,
  };
}
