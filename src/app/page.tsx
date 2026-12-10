import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  Dumbbell,
  Eye,
  FileText,
  Languages,
  ListChecks,
  Microscope,
  Rss,
  Search,
  ShieldCheck,
  Target,
  type LucideIcon,
} from "lucide-react";
import { site } from "@/lib/site";
import { topics } from "@/content/topics";
import { getActiveTopics, getAllArticles, toCardData } from "@/lib/articles";
import ArticleCard from "@/components/ArticleCard";
import TopicCard from "@/components/TopicCard";
import EvidenceBadge from "@/components/EvidenceBadge";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `${site.name}: new summaries` }] },
  },
};

const values: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Microscope, title: "Evidence first", text: "We start from published studies, not from opinions or trends." },
  { icon: FileText, title: "Original sources", text: "Every summary links to the study it describes and gives its DOI." },
  { icon: Languages, title: "Plain English", text: "Short sentences and everyday words. Technical terms are defined beside the text." },
  { icon: Target, title: "Practical takeaways", text: "What the finding could mean for an ordinary week, stated carefully." },
  { icon: Eye, title: "Limits in the open", text: "Each summary says how strong the evidence is and what it cannot show." },
  { icon: ShieldCheck, title: "No sensationalism", text: "No miracle claims, no advertising, no sponsored products." },
];

const steps = [
  {
    title: "Search",
    text: "A program searches Europe PMC, a public research library that includes PubMed, for new studies on our topics.",
  },
  {
    title: "Filter",
    text: "It keeps reviews, meta-analyses and randomised trials in people, and drops animal studies, opinion pieces and disease treatment.",
  },
  {
    title: "Write",
    text: "An AI model writes the summary from the study itself, in a fixed structure, in our own words.",
  },
  {
    title: "Check",
    text: "A second, separate AI pass compares the claims and numbers with the study. A summary that fails is not published.",
  },
];

function SectionHeader({
  eyebrow,
  title,
  children,
  action,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div className="max-w-2xl">
        <p className="eyebrow mb-2">{eyebrow}</p>
        <h2 className="text-[1.9rem] md:text-[2.25rem]">{title}</h2>
        {children && <p className="mt-3 text-lg text-ink-soft">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export default function HomePage() {
  const all = getAllArticles();
  const active = getActiveTopics();
  const emptyTopics = topics.length - active.length;

  // Featured: the newest summary with the strongest rating available. A fixed rule, not a popularity claim.
  const featured =
    all.find((a) => a.evidence === "strong") ?? all.find((a) => a.evidence === "moderate") ?? all[0];
  const latest = all.filter((a) => a.slug !== featured?.slug).slice(0, 4);
  const preview = all[0];

  const checked = all.filter((a) => a.accuracyCheck).length;
  const humanReviewed = all.filter((a) => a.reviewed || a.expertReviewed).length;

  return (
    <>
      {/* Hero */}
      <section className="on-forest bg-forest text-on-forest-soft">
        <div className="container-page grid gap-12 py-16 md:py-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
          <div>
            <p className="eyebrow mb-5">Health research, explained</p>
            <h1 className="mb-6 text-[2.5rem] leading-[1.05] md:text-[3.6rem]">
              Better health starts with better information.
            </h1>
            <p className="mb-8 max-w-xl text-lg md:text-xl">
              Real science. Plain English. Practical advice. See what the research actually found about training,
              food, sleep and living longer, in minutes instead of hours.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/research" className="btn btn-lime">
                Explore the research
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
              <Link href="/workouts/plan-finder" className="btn btn-ghost-forest">
                Find my workout
              </Link>
            </div>
          </div>

          {/* A real summary, shown the way every summary is laid out */}
          {preview && (
            <div className="rounded-xl border border-white/10 bg-forest-raised p-6 md:p-7">
              <p className="mb-4 text-[0.8rem] font-semibold uppercase tracking-[0.09em] text-on-forest-soft">
                Latest summary
              </p>
              <EvidenceBadge evidence={preview.evidence} />
              <h2 className="mt-3 mb-3 text-[1.45rem] leading-snug">
                <Link href={`/articles/${preview.slug}`} className="hover:text-lime">
                  {preview.title}
                </Link>
              </h2>
              {preview.takeaways[0] && (
                <p className="mb-5 border-l-2 border-lime/60 pl-4 text-[1rem] text-on-forest-soft">
                  {preview.takeaways[0]}
                </p>
              )}
              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/10 pt-4 text-[0.88rem]">
                <div>
                  <dt className="text-on-forest-soft/80">Study</dt>
                  <dd className="text-on-forest">
                    {preview.source.journal}, {preview.source.year}
                  </dd>
                </div>
                <div>
                  <dt className="text-on-forest-soft/80">Reading time</dt>
                  <dd className="text-on-forest">{preview.readingMinutes} min</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </section>

      {/* What you can count on */}
      <section className="border-b border-line bg-surface">
        <div className="container-page py-12 md:py-14">
          <h2 className="sr-only">What you can count on</h2>
          <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {values.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4">
                <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-tint text-link">
                  <Icon aria-hidden className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h3 className="mb-1 font-sans text-[1.02rem] font-semibold tracking-normal">{title}</h3>
                  <p className="text-[0.97rem] text-ink-soft">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="container-page">
        {/* Featured and latest */}
        <section className="pt-16 md:pt-20" aria-labelledby="featured-heading">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div className="max-w-2xl">
              <p className="eyebrow mb-2">Research</p>
              <h2 id="featured-heading" className="text-[1.9rem] md:text-[2.25rem]">
                Featured and latest summaries
              </h2>
            </div>
            <Link href="/research" className="link inline-flex items-center gap-1.5">
              <Search aria-hidden className="h-4 w-4" />
              Search all {all.length} summaries
            </Link>
          </div>
          {featured && (
            <div className="mb-5">
              <ArticleCard article={toCardData(featured)} featured />
            </div>
          )}
          <div className="grid gap-5 md:grid-cols-2">
            {latest.map((a) => (
              <ArticleCard key={a.slug} article={toCardData(a)} />
            ))}
          </div>
        </section>

        {/* Topics */}
        <section className="pt-16 md:pt-20">
          <SectionHeader eyebrow="Topics" title="Browse by what you care about" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {active.map((t) => (
              <TopicCard key={t.slug} topic={t} count={t.count} />
            ))}
          </div>
          {emptyTopics > 0 && (
            <p className="mt-5 text-[0.95rem] text-ink-faint">
              {emptyTopics} more {emptyTopics === 1 ? "topic appears" : "topics appear"} here once the first
              summary in {emptyTopics === 1 ? "it" : "each"} has passed our checks. We do not fill a topic for the
              sake of it.
            </p>
          )}
        </section>

        {/* Tools */}
        <section className="pt-16 md:pt-20">
          <SectionHeader eyebrow="Tools" title="Put the research to work">
            Training plans built from fixed rules, with the studies behind the main ones. They run in your browser
            and cost nothing.
          </SectionHeader>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div className="on-forest rounded-xl bg-forest p-7 text-on-forest-soft md:p-9">
              <span className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-forest-raised text-lime">
                <ClipboardList aria-hidden className="h-6 w-6" strokeWidth={1.75} />
              </span>
              <h3 className="mb-3 text-[1.6rem]">Workout plan finder</h3>
              <p className="mb-6 max-w-lg">
                Answer a few questions about your goal, schedule and equipment and get a week of training with
                exercises, sets, reps and rest. The plan lists the studies behind its main rules.
              </p>
              <Link href="/workouts/plan-finder" className="btn btn-lime">
                Find my workout
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-5">
              <Link href="/workouts" className="card card-link group flex items-start gap-4 p-6">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-tint text-link">
                  <Dumbbell aria-hidden className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block font-serif text-[1.2rem] font-semibold text-ink">Ready-made plans</span>
                  <span className="block text-[0.97rem] text-ink-soft">
                    Six plans by goal, with a new plan of the week every Monday.
                  </span>
                </span>
              </Link>
              <Link href="/workouts/exercises" className="card card-link group flex items-start gap-4 p-6">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-tint text-link">
                  <ListChecks aria-hidden className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span>
                  <span className="block font-serif text-[1.2rem] font-semibold text-ink">Exercise guide</span>
                  <span className="block text-[0.97rem] text-ink-soft">
                    How to set up each exercise and the most common mistake to avoid.
                  </span>
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* How research is chosen and checked */}
        <section className="pt-16 md:pt-20">
          <SectionHeader
            eyebrow="Method"
            title="How a study becomes a summary"
            action={
              <Link href="/how-we-work" className="link inline-flex items-center gap-1.5">
                Read the full methodology
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            }
          />
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="card p-5">
                <span className="mb-3 inline-flex h-8 w-8 items-center justify-center rounded-md bg-forest font-semibold text-lime">
                  {i + 1}
                </span>
                <h3 className="mb-1.5 font-sans text-[1.05rem] font-semibold tracking-normal">{s.title}</h3>
                <p className="text-[0.95rem] text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-3xl text-[0.97rem] text-ink-soft">
            Where things stand today: {all.length} summaries are published, {checked} of them with a passed AI
            accuracy check on record, and {humanReviewed} read against the study by a person. Each summary shows
            its own status, and we only label one as human reviewed when a named person has done it.
          </p>
        </section>

        {/* Weekly roundup and founder */}
        <section className="grid gap-5 pt-16 md:pt-20 lg:grid-cols-2">
          <div className="card p-7 md:p-9">
            <p className="eyebrow mb-2">Every week</p>
            <h2 className="mb-3 text-[1.6rem]">The weekly research roundup</h2>
            <p className="mb-6 text-ink-soft">
              Each week&apos;s new summaries on one page, with the one thing worth remembering from each. An email
              edition is planned but not available yet, so for now you can follow by RSS.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/weekly" className="btn btn-primary">
                <BookOpen aria-hidden className="h-4 w-4" />
                Read this week&apos;s roundup
              </Link>
              <a href="/feed.xml" className="btn btn-secondary">
                <Rss aria-hidden className="h-4 w-4" />
                RSS feed
              </a>
            </div>
          </div>
          <div className="card p-7 md:p-9">
            <p className="eyebrow mb-2">Who is behind this</p>
            <h2 className="mb-3 text-[1.6rem]">Built by one person who got tired of 30-minute videos</h2>
            <p className="mb-6 text-ink-soft">
              I&apos;m {site.owner}. I have trained since I was 16 and care about longevity, muscle growth and
              staying healthy. I am not a doctor or a scientist, which is exactly why every summary links to its
              source and shows how it was checked.
            </p>
            <Link href="/about" className="link inline-flex items-center gap-1.5">
              More about the site and its limits
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
