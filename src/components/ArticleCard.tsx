import Link from "next/link";
import type { ArticleCardData } from "@/lib/articles";
import { formatDate } from "@/lib/article-format";
import { getTopic } from "@/content/topics";
import EvidenceBadge from "./EvidenceBadge";

export default function ArticleCard({
  article,
  showTopic = true,
}: {
  article: ArticleCardData;
  showTopic?: boolean;
}) {
  const topic = getTopic(article.topic);
  return (
    <article className="rounded-2xl border border-line bg-paper p-6 shadow-[0_1px_0_rgba(43,38,32,0.04)] transition hover:border-ink-faint/50 hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2 text-sm text-ink-faint mb-3">
        {showTopic && topic && (
          <Link
            href={`/topics/${topic.slug}`}
            className={`font-semibold ${topic.accent} hover:underline underline-offset-4`}
          >
            {topic.emoji} {topic.name}
          </Link>
        )}
        {showTopic && <span aria-hidden>·</span>}
        <time dateTime={article.date}>{formatDate(article.date)}</time>
      </div>
      <h3 className="text-xl leading-snug mb-2">
        <Link href={`/articles/${article.slug}`} className="hover:text-terracotta-deep">
          {article.title}
        </Link>
      </h3>
      <p className="text-ink-soft mb-4">{article.summary}</p>
      <div className="flex flex-wrap items-center gap-3">
        <EvidenceBadge evidence={article.evidence} />
        <span className="text-sm text-ink-faint">
          {article.studyType} · {article.readingMinutes} min read
        </span>
      </div>
    </article>
  );
}
