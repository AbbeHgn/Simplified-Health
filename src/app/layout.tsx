import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { topics } from "@/content/topics";

export const metadata: Metadata = {
  title: {
    default: "Simplified Health",
    template: "%s · Simplified Health",
  },
  description:
    "New health and fitness research, explained in plain words. Muscle growth, heart health, brain foods and sleep, with links to every original study.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">
        <header className="border-b border-line bg-paper/80 backdrop-blur">
          <div className="mx-auto max-w-5xl px-5 py-4 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Link href="/" className="font-serif text-2xl font-semibold tracking-tight text-ink">
              Simplified <span className="text-terracotta">Health</span>
            </Link>
            <nav className="flex flex-wrap gap-x-5 gap-y-1 text-base text-ink-soft">
              {topics.map((t) => (
                <Link key={t.slug} href={`/topics/${t.slug}`} className="hover:text-ink">
                  {t.name}
                </Link>
              ))}
              <Link href="/glossary" className="hover:text-ink">
                Glossary
              </Link>
              <Link href="/about" className="hover:text-ink">
                About
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-line mt-20 bg-paper">
          <div className="mx-auto max-w-5xl px-5 py-10 grid gap-8 md:grid-cols-3 text-base text-ink-soft">
            <div>
              <p className="font-serif text-xl text-ink mb-2">Simplified Health</p>
              <p>
                New research on health and fitness, rewritten in everyday words. Every summary links
                to the original study so you can check it yourself.
              </p>
            </div>
            <div>
              <p className="font-semibold text-ink mb-2">Topics</p>
              <ul className="space-y-1">
                {topics.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/topics/${t.slug}`} className="hover:text-ink">
                      {t.emoji} {t.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-semibold text-ink mb-2">Please note</p>
              <p>
                This site explains research. It is not medical advice. Talk to a doctor before
                changing medication, diet or training because of something you read here.
              </p>
              <p className="mt-3">
                <Link href="/about" className="underline underline-offset-4 hover:text-ink">
                  How we pick and summarise studies
                </Link>
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
