import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import type { TopicSlug } from "@/content/topics";

import type { Evidence } from "./article-format";

export { evidenceLabel, formatDate } from "./article-format";
export type { Evidence } from "./article-format";

export type Article = {
  slug: string;
  title: string;
  /** One or two sentences, in plain words */
  summary: string;
  topic: TopicSlug;
  /** ISO date the summary was published on this site */
  date: string;
  evidence: Evidence;
  studyType: string;
  source: {
    title: string;
    journal: string;
    year: number;
    url: string;
  };
  /** Glossary slugs used in this article */
  terms: string[];
  /** Short list of practical takeaways */
  takeaways: string[];
  /** True when the summary was written by AI in the daily pipeline */
  generated: boolean;
  /** Set when an independent AI pass has compared every claim with the study */
  accuracyCheck?: { date: string; claims: number };
  /** Set when a person has read the summary against the study */
  reviewed?: { by: string; date: string };
  /** Dated notes on what was changed after publication */
  corrections: { date: string; note: string }[];
  /** Rough reading time in minutes */
  readingMinutes: number;
  bodyHtml: string;
};

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");

function parseArticle(filename: string): Article {
  const slug = filename.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(ARTICLES_DIR, filename), "utf8");
  const { data, content } = matter(raw);
  const bodyHtml = marked.parse(content, { async: false }) as string;
  const takeaways: string[] = data.takeaways ?? [];
  const words = `${data.summary} ${takeaways.join(" ")} ${content}`.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: data.title,
    summary: data.summary,
    topic: data.topic,
    date: data.date,
    evidence: data.evidence,
    studyType: data.studyType,
    source: data.source,
    terms: data.terms ?? [],
    takeaways,
    generated: data.generated === true,
    accuracyCheck: data.accuracyCheck,
    reviewed: data.reviewed,
    corrections: Array.isArray(data.corrections) ? data.corrections : [],
    readingMinutes: Math.max(1, Math.round(words / 220)),
    bodyHtml,
  };
}

let cache: Article[] | null = null;

export function getAllArticles(): Article[] {
  if (cache) return cache;
  const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".md"));
  cache = files
    .map(parseArticle)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return cache;
}

export function getArticle(slug: string): Article | undefined {
  return getAllArticles().find((a) => a.slug === slug);
}

export function getArticlesByTopic(topic: TopicSlug): Article[] {
  return getAllArticles().filter((a) => a.topic === topic);
}

/** The parts of an article a card needs. Small enough to hand to the browser. */
export type ArticleCardData = Pick<
  Article,
  "slug" | "title" | "summary" | "topic" | "date" | "evidence" | "studyType" | "readingMinutes"
>;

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
  };
}
