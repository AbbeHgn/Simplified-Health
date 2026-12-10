import type { Metadata } from "next";
import Link from "next/link";
import { Layers } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { LastReviewed, NothingYet } from "@/components/evidence/parts";
import { getPublishedConsensus } from "@/lib/evidence-pages";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Research consensus: what the evidence says as a whole",
    description:
      "Pages that sum up the overall state of the research on one question: where the evidence is strong, where it is uncertain and where studies disagree.",
    path: "/consensus",
    // An empty list is of no use to someone arriving from a search engine.
    noindex: getPublishedConsensus().length === 0,
  });
}

const steps = [
  "The page is drafted from published research, with at least one systematic review or meta-analysis among its sources.",
  "Every statement about the research names the sources it rests on, and every source is opened and compared before it is listed.",
  "A named person reads the whole page against its sources. Only then is it shown here, with their name and the date.",
  "The page says plainly whether anyone with medical or scientific training has reviewed it.",
];

export default function ConsensusIndexPage() {
  const pages = getPublishedConsensus();
  return (
    <>
      <PageHeader
        trail={[{ name: "Consensus", href: "/consensus" }]}
        eyebrow="The bigger picture"
        title="Research consensus"
        lead="One study is one piece of evidence. These pages look at a whole question: what the research suggests overall, where it is strong, where it is still uncertain and where studies disagree."
        icon={<Layers aria-hidden className="h-6 w-6" />}
      />
      <div className="container-page py-10 md:py-12">
        {pages.length === 0 ? (
          <NothingYet what="consensus page" steps={steps} />
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {pages.map((p) => (
              <li key={p.slug}>
                <article className="card card-link relative flex h-full flex-col p-5 md:p-6">
                  <h2 className="mb-2 text-[1.3rem] leading-snug">
                    <Link
                      href={`/consensus/${p.slug}`}
                      className="after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:text-link"
                    >
                      {p.title}
                    </Link>
                  </h2>
                  <p className="text-ink-soft">{p.summary}</p>
                  <LastReviewed page={p} />
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
