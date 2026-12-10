import Link from "next/link";
import { Rss } from "lucide-react";
import { site, reportUrl } from "@/lib/site";
import type { HeaderTopic } from "./SiteHeader";
import { LogoMark } from "./ui/Logo";

function Column({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 font-sans text-[0.8rem] font-semibold uppercase tracking-[0.09em] text-lime">{title}</h2>
      <ul className="space-y-2 text-[0.97rem]">{children}</ul>
    </div>
  );
}

const linkClass = "text-on-forest-soft hover:text-on-forest underline-offset-4 hover:underline";

export default function SiteFooter({
  topics,
  consensus = false,
  myths = false,
}: {
  topics: HeaderTopic[];
  /** True once at least one consensus page has been reviewed and published */
  consensus?: boolean;
  /** True once at least one myth page has been reviewed and published */
  myths?: boolean;
}) {
  return (
    <footer className="on-forest no-print mt-24 bg-forest text-on-forest-soft">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="mb-4 flex items-center gap-2.5">
            <LogoMark className="h-8 w-8 rounded-lg ring-1 ring-white/15" />
            <span className="font-serif text-xl font-semibold text-on-forest">{site.name}</span>
          </p>
          <p className="max-w-sm text-[0.97rem]">
            Health, fitness and longevity research in plain English. Every summary links to the original study and
            shows how it was checked.
          </p>
          <p className="mt-4 max-w-sm text-[0.9rem]">
            Independent. No advertising, no sponsors and no affiliate links.
          </p>
        </div>
        <Column title="Research">
          <li>
            <Link href="/research" className={linkClass}>
              All summaries
            </Link>
          </li>
          {topics.map((t) => (
            <li key={t.slug}>
              <Link href={`/topics/${t.slug}`} className={linkClass}>
                {t.name}
              </Link>
            </li>
          ))}
          {consensus && (
            <li>
              <Link href="/consensus" className={linkClass}>
                Research consensus
              </Link>
            </li>
          )}
          {myths && (
            <li>
              <Link href="/myths" className={linkClass}>
                Health myths
              </Link>
            </li>
          )}
          <li>
            <Link href="/weekly" className={linkClass}>
              Weekly roundup
            </Link>
          </li>
          <li>
            <Link href="/glossary" className={linkClass}>
              Glossary
            </Link>
          </li>
        </Column>
        <Column title="Tools">
          <li>
            <Link href="/tools" className={linkClass}>
              Calculators
            </Link>
          </li>
          <li>
            <Link href="/workouts/plan-finder" className={linkClass}>
              Workout plan finder
            </Link>
          </li>
          <li>
            <Link href="/workouts" className={linkClass}>
              Workout plans
            </Link>
          </li>
          <li>
            <Link href="/workouts/exercises" className={linkClass}>
              Exercise guide
            </Link>
          </li>
          <li>
            <Link href="/saved" className={linkClass}>
              Saved summaries
            </Link>
          </li>
          <li>
            <a href="/feed.xml" className={`${linkClass} inline-flex items-center gap-1.5`}>
              <Rss aria-hidden className="h-4 w-4" />
              RSS feed
            </a>
          </li>
        </Column>
        <Column title="About">
          <li>
            <Link href="/about" className={linkClass}>
              About and founder
            </Link>
          </li>
          <li>
            <Link href="/how-we-work" className={linkClass}>
              Editorial methodology
            </Link>
          </li>
          <li>
            <Link href="/how-we-work#corrections" className={linkClass}>
              Corrections policy
            </Link>
          </li>
          <li>
            <a href={reportUrl("General feedback", "/")} className={linkClass} rel="noopener noreferrer">
              Report a mistake
            </a>
          </li>
          <li>
            <Link href="/privacy" className={linkClass}>
              Privacy
            </Link>
          </li>
          <li>
            <Link href="/terms" className={linkClass}>
              Terms of use
            </Link>
          </li>
        </Column>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-6 text-[0.88rem]">
          {site.name} explains published research for general education. It is not medical advice and does not
          replace a doctor, dietitian or physiotherapist. Talk to a professional before changing medication, diet or
          training.
        </p>
      </div>
    </footer>
  );
}
