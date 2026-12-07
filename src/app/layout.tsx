import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import "./globals.css";
import { topics } from "@/content/topics";
import { site } from "@/lib/site";
import SiteNav, { SiteNavFallback } from "@/components/SiteNav";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: health research in plain words`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  alternates: {
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `${site.name}: new summaries` }] },
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name}: health research in plain words`,
    description: site.description,
    locale: "en_GB",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf6ef" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1915" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-button focus:px-5 focus:py-2 focus:font-semibold focus:text-white"
        >
          Skip to the content
        </a>

        <header className="border-b border-line bg-paper/80 backdrop-blur">
          <div className="mx-auto max-w-5xl px-5 pt-4 pb-3 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
            <Link href="/" className="font-serif text-2xl font-semibold tracking-tight text-ink">
              Simplified <span className="text-terracotta">Health</span>
            </Link>
            <nav aria-label="Main" className="-mx-3 flex flex-wrap gap-x-1 gap-y-1 text-base">
              <Suspense fallback={<SiteNavFallback />}>
                <SiteNav />
              </Suspense>
            </nav>
          </div>
          <nav
            aria-label="Topics"
            className="mx-auto max-w-5xl px-5 pb-3 flex gap-x-4 gap-y-1 text-[0.95rem] text-ink-soft overflow-x-auto md:flex-wrap md:overflow-visible"
          >
            {topics.map((t) => (
              <Link key={t.slug} href={`/topics/${t.slug}`} className="hover:text-ink whitespace-nowrap">
                <span aria-hidden>{t.emoji}</span> {t.shortName ?? t.name}
              </Link>
            ))}
          </nav>
        </header>

        <main id="main" className="flex-1">
          {children}
        </main>

        <footer className="border-t border-line mt-20 bg-paper">
          <div className="mx-auto max-w-5xl px-5 py-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-base text-ink-soft">
            <div>
              <p className="font-serif text-xl text-ink mb-2">Simplified Health</p>
              <p>
                New research on health and fitness, rewritten in everyday words. Every summary links
                to the original study so you can check it yourself.
              </p>
            </div>
            <div>
              <p className="font-semibold text-ink mb-2">Research</p>
              <ul className="space-y-1">
                {topics.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/topics/${t.slug}`} className="hover:text-ink">
                      <span aria-hidden>{t.emoji}</span> {t.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/research" className="hover:text-ink">
                    All summaries
                  </Link>
                </li>
                <li>
                  <Link href="/weekly" className="hover:text-ink">
                    Weekly roundup
                  </Link>
                </li>
                <li>
                  <Link href="/glossary" className="hover:text-ink">
                    Glossary
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-ink mb-2">Workouts</p>
              <ul className="space-y-1">
                <li>
                  <Link href="/workouts" className="hover:text-ink">
                    Plan of the week
                  </Link>
                </li>
                <li>
                  <Link href="/workouts/plan-finder" className="hover:text-ink">
                    Plan finder
                  </Link>
                </li>
                <li>
                  <Link href="/workouts#busy" className="hover:text-ink">
                    Basics for busy people
                  </Link>
                </li>
                <li>
                  <Link href="/workouts/exercises" className="hover:text-ink">
                    Exercise guide
                  </Link>
                </li>
              </ul>
              <p className="font-semibold text-ink mt-5 mb-2">Follow</p>
              <ul className="space-y-1">
                <li>
                  <a href="/feed.xml" className="hover:text-ink">
                    RSS feed
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-ink mb-2">Please note</p>
              <p>
                This site explains research. It is not medical advice. Talk to a doctor before
                changing medication, diet or training because of something you read here.
              </p>
              <ul className="mt-3 space-y-1">
                <li>
                  <Link href="/how-we-work" className="underline underline-offset-4 hover:text-ink">
                    How we work and fix mistakes
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="underline underline-offset-4 hover:text-ink">
                    Privacy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="underline underline-offset-4 hover:text-ink">
                    Terms of use
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
