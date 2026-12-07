import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import type { TopicSlug } from "@/content/topics";

export type Evidence = "strong" | "moderate" | "early" | "mixed";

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
  bodyHtml: string;
};

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");

function parseArticle(filename: string): Article {
  const slug = filename.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(ARTICLES_DIR, filename), "utf8");
  const { data, content } = matter(raw);
  const bodyHtml = marked.parse(content, { async: false }) as string;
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
    takeaways: data.takeaways ?? [],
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

export const evidenceLabel: Record<Evidence, { label: string; hint: string; className: string }> = {
  strong: {
    label: "Strong evidence",
    hint: "Large trials or a meta-analysis of many good studies.",
    className: "bg-sage-soft text-sage",
  },
  moderate: {
    label: "Moderate evidence",
    hint: "Good studies, but fewer of them or with some limits.",
    className: "bg-sky-soft text-sky",
  },
  early: {
    label: "Early evidence",
    hint: "A small or single study. Interesting, not settled.",
    className: "bg-honey-soft text-honey",
  },
  mixed: {
    label: "Mixed evidence",
    hint: "Studies disagree, or a big trial didn't confirm earlier hopes.",
    className: "bg-plum-soft text-plum",
  },
};

export function formatDate(iso: string): string {
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
