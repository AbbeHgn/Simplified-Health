import type { Metadata } from "next";
import { glossary } from "@/content/glossary";

export const metadata: Metadata = {
  title: "Glossary",
  description: "Research jargon explained in plain words: meta-analysis, placebo, hypertrophy, confounder and more.",
  alternates: { canonical: "/glossary" },
};

export default function GlossaryPage() {
  const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term));
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <header className="max-w-3xl mb-10">
        <h1 className="text-4xl mb-4">The jargon, decoded</h1>
        <p className="text-xl text-ink-soft">
          Research papers use words that mean something precise to scientists and nothing to the
          rest of us. Here is what they actually mean.
        </p>
      </header>

      <dl className="grid gap-4 md:grid-cols-2">
        {sorted.map((t) => (
          <div
            key={t.slug}
            id={t.slug}
            className="rounded-2xl border border-line bg-paper p-6 scroll-mt-6 target:border-terracotta"
          >
            <dt className="font-serif text-xl font-semibold mb-2">{t.term}</dt>
            <dd className="text-ink-soft">
              <p>{t.plain}</p>
              {t.example && (
                <p className="mt-3 text-base border-l-2 border-honey pl-3 text-ink-soft">
                  <span className="font-semibold text-ink">Example: </span>
                  {t.example}
                </p>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
