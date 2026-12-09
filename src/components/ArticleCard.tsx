import Link from "next/link";
import type { ArticleCardData } from "@/lib/articles";
import { formatShortDate } from "@/lib/article-format";
import { getTopic } from "@/content/topics";
import EvidenceBadge from "./EvidenceBadge";
import TopicIcon from "./ui/TopicIcon";

export default function ArticleCard({
  article,
  showTopic = true,
  featured = false,
  headingLevel = 3,
}: {
  article: ArticleCardData;
  showTopic?: boolean;
  /** A larger card for the top of a page */
  featured?: boolean;
  headingLevel?: 2 | 3;
}) {
  const topic = getTopic(article.topic);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article
      className={`card card-link relative flex h-full flex-col ${featured ? "p-6 md:p-9" : "p-5 md:p-6"}`}
    >
      <div className="mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.85rem] text-ink-faint">
        {showTopic && topic && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-link">
            <TopicIcon name={topic.icon} className="h-4 w-4" />
            {topic.name}
          </span>
        )}
        {showTopic && topic && <span aria-hidden>·</span>}
        <time dateTime={article.date}>{formatShortDate(article.date)}</time>
        <span aria-hidden>·</span>
        <span>{article.readingMinutes} min read</span>
      </div>
      <Heading className={`mb-2 ${featured ? "text-2xl md:text-[2rem]" : "text-[1.3rem]"} leading-snug`}>
        {/* The link covers the whole card, so the card is one large target */}
        <Link
          href={`/articles/${article.slug}`}
          className="after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:text-link"
        >
          {article.title}
        </Link>
      </Heading>
      <p className={`mb-5 text-ink-soft ${featured ? "text-lg max-w-3xl" : "text-base"}`}>{article.summary}</p>
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2">
        <EvidenceBadge evidence={article.evidence} />
        <span className="text-[0.85rem] text-ink-faint">{article.studyType}</span>
      </div>
    </article>
  );
}
