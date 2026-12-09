import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Topic } from "@/content/topics";
import TopicIcon from "./ui/TopicIcon";

export default function TopicCard({ topic, count }: { topic: Topic; count: number }) {
  return (
    <Link href={`/topics/${topic.slug}`} className="card card-link group flex h-full flex-col p-5">
      <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-tint text-link">
        <TopicIcon name={topic.icon} />
      </span>
      <h3 className="mb-1 text-[1.2rem]">{topic.name}</h3>
      <p className="mb-4 text-base text-ink-soft">{topic.tagline}</p>
      <p className="mt-auto inline-flex items-center gap-1.5 text-[0.9rem] font-semibold text-link">
        {count} {count === 1 ? "summary" : "summaries"}
        <ArrowRight aria-hidden className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </p>
    </Link>
  );
}
