import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircleQuestion } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { LastReviewed, NothingYet, VerdictChip } from "@/components/evidence/parts";
import { getPublishedMyths, verdicts, type Verdict } from "@/lib/evidence-pages";
import { pageMetadata } from "@/lib/metadata";

export function generateMetadata(): Metadata {
  return pageMetadata({
    title: "Health myths, checked against the research",
    description:
      "Common health and fitness questions, each answered with a verdict, the research behind it, what that research cannot tell us and links to the studies.",
    path: "/myths",
    // An empty list is of no use to someone arriving from a search engine.
    noindex: getPublishedMyths().length === 0,
  });
}

const steps = [
  "The page starts from a question people really ask, and is drafted from published research.",
  "It gets one of five verdicts. Where the research is mixed, the verdict says so instead of forcing a yes or a no.",
  "Every statement about the research names its sources, and the page lists what those sources cannot tell us.",
  "A named person reads the whole page against its sources. Only then is it shown here, with their name and the date.",
];

export default function MythsIndexPage() {
  const pages = getPublishedMyths();
  return (
    <>
      <PageHeader
        trail={[{ name: "Myths", href: "/myths" }]}
        eyebrow="Questions people ask"
        title="Health myths"
        lead="Things you hear at the gym, read online or were told as a child, checked against the research. Few of them turn out to be simply true or simply false."
        icon={<MessageCircleQuestion aria-hidden className="h-6 w-6" />}
      />
      <div className="container-page py-10 md:py-12">
        {pages.length === 0 ? (
          <NothingYet what="myth page" steps={steps} />
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {pages.map((p) => (
              <li key={p.slug}>
                <article className="card card-link relative flex h-full flex-col p-5 md:p-6">
                  <p className="mb-3">
                    <VerdictChip verdict={p.verdict} />
                  </p>
                  <h2 className="mb-2 text-[1.3rem] leading-snug">
                    <Link
                      href={`/myths/${p.slug}`}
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

        <section aria-labelledby="verdicts-h" className="mt-12 max-w-[44rem]">
          <h2 id="verdicts-h" className="mb-4 text-[1.35rem]">
            The five verdicts
          </h2>
          <dl className="space-y-3">
            {(Object.keys(verdicts) as Verdict[]).map((v) => (
              <div key={v} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <dt>
                  <VerdictChip verdict={v} />
                </dt>
                <dd className="text-ink-soft">{verdicts[v].meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
