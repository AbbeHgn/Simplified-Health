import type { MetadataRoute } from "next";
import { getActiveTopics, getAllArticles, getArticlesByTopic } from "@/lib/articles";
import { presets } from "@/lib/workouts/plan";
import { site } from "@/lib/site";
import { tools } from "@/lib/tools/references";
import { getPublishedConsensus, getPublishedMyths, lastReviewed } from "@/lib/evidence-pages";

/* Dates come from the articles, not the clock, so this file is built once per deploy. */
export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticles();
  const newest = articles[0]?.date;
  const consensus = getPublishedConsensus();
  const myths = getPublishedMyths();
  const page = (path: string, lastModified?: string, priority = 0.6) => ({
    url: `${site.url}${path}`,
    lastModified,
    priority,
  });

  return [
    page("/", newest, 1),
    page("/research", newest, 0.9),
    page("/workouts", undefined, 0.9),
    page("/workouts/plan-finder", undefined, 0.8),
    ...presets.map((p) => page(`/workouts/${p.slug}`, undefined, 0.7)),
    // Topics with no summaries yet are left out until they have one.
    ...getActiveTopics().map((t) => page(`/topics/${t.slug}`, getArticlesByTopic(t.slug)[0]?.date, 0.8)),
    ...articles.map((a) => page(`/articles/${a.slug}`, a.updated ?? a.date, 0.7)),
    page("/glossary", undefined, 0.5),
    page("/weekly", newest, 0.8),
    page("/workouts/exercises", undefined, 0.6),
    page("/tools", undefined, 0.8),
    ...tools.map((t) => page(`/tools/${t.slug}`, undefined, 0.7)),
    // Consensus and myth pages are listed only once a person has reviewed at least one.
    ...(consensus.length > 0 ? [page("/consensus", undefined, 0.8)] : []),
    ...consensus.map((c) => page(`/consensus/${c.slug}`, lastReviewed(c), 0.8)),
    ...(myths.length > 0 ? [page("/myths", undefined, 0.8)] : []),
    ...myths.map((m) => page(`/myths/${m.slug}`, lastReviewed(m), 0.7)),
    page("/about", undefined, 0.4),
    page("/how-we-work", undefined, 0.6),
    page("/privacy", undefined, 0.2),
    page("/terms", undefined, 0.2),
  ];
}
