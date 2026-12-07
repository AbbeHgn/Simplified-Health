import Link from "next/link";
import type { Topic } from "@/content/topics";

export default function TopicCard({ topic, count }: { topic: Topic; count: number }) {
  return (
    <Link
      href={`/topics/${topic.slug}`}
      className={`block rounded-2xl ${topic.tint} p-6 transition hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div className="text-3xl mb-3" aria-hidden>
        {topic.emoji}
      </div>
      <h3 className="text-xl mb-1">{topic.name}</h3>
      <p className="text-ink-soft mb-3">{topic.tagline}</p>
      <p className={`text-sm font-semibold ${topic.accent}`}>
        {count} {count === 1 ? "summary" : "summaries"} →
      </p>
    </Link>
  );
}
