import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, Rss, Wrench } from "lucide-react";
import { formatDate } from "@/lib/articles";
import { buildIssue, newsletterOpen, type IssueItem } from "@/lib/newsletter";
import { getWeeks } from "@/lib/weekly";
import EvidenceBadge from "@/components/EvidenceBadge";
import PageHeader from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "The weekly roundup",
  description:
    "One page per week: every new study we explained, the one to read first, how strong its evidence is and a link to the original research.",
  path: "/weekly",
});

function formatRange(monday: string, sunday: string): string {
  const day = (iso: string) =>
    new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  return `${day(monday)} to ${formatDate(sunday)}`;
}

/** In-site address of a summary. The issue holds full addresses, which emails need. */
const local = (url: string) => url.replace(site.url, "");

function Links({ item }: { item: IssueItem }) {
  return (
    <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[0.95rem]">
      <Link href={local(item.url)} className="inline-flex min-h-11 items-center gap-1 font-semibold text-link hover:underline">
        Read the summary
        <span className="sr-only">: {item.title}</span>
        <ArrowRight aria-hidden className="h-4 w-4" />
      </Link>
      <a href={item.studyUrl} className="inline-flex min-h-11 items-center gap-1 text-link hover:underline" rel="noopener noreferrer">
        <span>
          Original study<span className="sr-only"> behind {item.title}</span>, {item.journal} {item.year}
        </span>
        <ArrowUpRight aria-hidden className="h-4 w-4" />
      </a>
    </p>
  );
}

export default function WeeklyPage() {
  const issues = getWeeks().map(buildIssue);
  const open = newsletterOpen();

  return (
    <>
      <PageHeader
        trail={[{ name: "This week", href: "/weekly" }]}
        eyebrow="The weekly roundup"
        title="What the research said, week by week"
        lead="If you only visit once a week, read this page. Each week's new studies are in one place: the one to start with, what each found in a sentence, how far to trust it, and a link to the original research."
      />
      <div className="container-page py-10 md:py-14">
        {issues.length > 1 && (
          <nav aria-label="Weeks" className="mb-10 flex flex-wrap gap-2 text-base">
            {issues.slice(0, 12).map((w, i) => (
              <a
                key={w.monday}
                href={`#week-${w.monday}`}
                className="inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 font-semibold text-ink-soft hover:border-line-strong hover:text-ink"
              >
                {i === 0 ? "Latest" : formatDate(w.monday).replace(/ \d{4}$/, "")}
              </a>
            ))}
          </nav>
        )}

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-14">
          <div className="min-w-0 max-w-[46rem] space-y-16">
            {issues.map((issue, i) => {
              const count = issue.others.length + 1;
              return (
                <section key={issue.monday} id={`week-${issue.monday}`} aria-labelledby={`week-${issue.monday}-h`} className="scroll-mt-24">
                  <h2 id={`week-${issue.monday}-h`} className="mb-1 text-2xl">
                    {i === 0 ? "Latest week: " : ""}
                    {formatRange(issue.monday, issue.sunday)}
                  </h2>
                  <p className="mb-6 text-ink-soft">
                    {count} new {count === 1 ? "summary" : "summaries"}
                  </p>

                  <article className="rounded-xl bg-tint p-6 md:p-8">
                    <p className="eyebrow mb-2">{count === 1 ? "This week's study" : "Start here"}</p>
                    <h3 className="mb-2 text-[1.5rem] leading-snug">
                      <Link href={local(issue.featured.url)} className="hover:text-link">
                        {issue.featured.title}
                      </Link>
                    </h3>
                    {issue.featured.finding && <p className="mb-3 font-serif text-lg text-ink">{issue.featured.finding}</p>}
                    <p className="text-ink">
                      <span className="font-semibold">In short:</span> {issue.featured.takeaway}
                    </p>
                    <div className="mt-4 flex flex-wrap items-start gap-x-3 gap-y-2">
                      <EvidenceBadge evidence={issue.featured.evidence} />
                      <p className="min-w-0 flex-1 basis-64 text-[0.95rem] text-ink-soft">{issue.featured.caution}</p>
                    </div>
                    <Links item={issue.featured} />
                  </article>

                  {issue.others.length > 0 && (
                    <>
                      <h3 className="mb-1 mt-8 text-xl">Also this week</h3>
                      <ul className="divide-y divide-line">
                        {issue.others.map((item) => (
                          <li key={item.slug} className="py-5">
                            <h4 className="mb-1.5 text-[1.15rem] leading-snug">
                              <Link href={local(item.url)} className="hover:text-link">
                                {item.title}
                              </Link>
                            </h4>
                            <p className="text-ink-soft">{item.takeaway}</p>
                            <div className="mt-3">
                              <EvidenceBadge evidence={item.evidence} />
                            </div>
                            <Links item={item} />
                          </li>
                        ))}
                      </ul>
                    </>
                  )}

                  {i === 0 && (
                    <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-line bg-surface p-5">
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-tint text-link">
                        <Wrench aria-hidden className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1 basis-60">
                        <p className="font-semibold text-ink">A tool to try: {issue.tool.name}</p>
                        <p className="text-[0.95rem] text-ink-soft">{issue.tool.short}</p>
                      </div>
                      <Link href={local(issue.tool.url)} className="btn btn-secondary">
                        Open it
                        <ArrowRight aria-hidden className="h-4 w-4" />
                      </Link>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          <aside className="space-y-6">
            {/* When a newsletter service is connected, the signup form goes here. Until then the page says so. */}
            {!open && (
              <div className="rounded-xl border border-line bg-surface p-5">
                <p className="mb-2 flex items-center gap-2 font-semibold text-ink">
                  <Mail aria-hidden className="h-5 w-5 text-link" />
                  By email
                </p>
                <p className="text-[0.95rem] text-ink-soft">
                  There is no email newsletter yet, so there is nothing to sign up for. When it starts, it will carry
                  exactly what is on this page, once a week, and nothing else.
                </p>
              </div>
            )}
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="mb-2 flex items-center gap-2 font-semibold text-ink">
                <Rss aria-hidden className="h-5 w-5 text-link" />
                Follow without email
              </p>
              <p className="mb-3 text-[0.95rem] text-ink-soft">
                The RSS feed lists every new summary the day it is published. Any feed reader can follow it.
              </p>
              <a href="/feed.xml" className="inline-flex min-h-11 items-center gap-1 font-semibold text-link hover:underline">
                Open the RSS feed
                <ArrowUpRight aria-hidden className="h-4 w-4" />
              </a>
            </div>
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="mb-2 font-semibold text-ink">How &quot;start here&quot; is chosen</p>
              <p className="text-[0.95rem] text-ink-soft">
                By a fixed rule, not by taste: the study with the strongest evidence rating that week, and the newest
                one when several share a rating.{" "}
                <Link href="/how-we-work#ratings" className="text-link underline underline-offset-2">
                  What the ratings mean
                </Link>
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
