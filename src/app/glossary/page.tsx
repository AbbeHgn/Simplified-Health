import type { Metadata } from "next";
import { glossary } from "@/content/glossary";
import PageHeader from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Glossary",
  description: "Research jargon explained in plain words: meta-analysis, placebo, hypertrophy, confounder and more.",
  path: "/glossary",
});

export default function GlossaryPage() {
  const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term));
  return (
    <>
      <PageHeader
        trail={[{ name: "Glossary", href: "/glossary" }]}
        eyebrow={`${sorted.length} terms`}
        title="The jargon, decoded"
        lead="Research papers use words that mean something precise to scientists and nothing to the rest of us. Here is what they actually mean."
      />
      <div className="container-page py-10 md:py-14">
      <dl className="grid gap-4 md:grid-cols-2">
        {sorted.map((t) => (
          <div
            key={t.slug}
            id={t.slug}
            className="card scroll-mt-24 p-6 target:border-primary target:ring-2 target:ring-primary/30"
          >
            <dt className="font-serif text-xl font-semibold mb-2">{t.term}</dt>
            <dd className="text-ink-soft">
              <p>{t.plain}</p>
              {t.example && (
                <p className="mt-3 text-base border-l-2 border-line pl-3 text-ink-soft">
                  <span className="font-semibold text-ink">Example: </span>
                  {t.example}
                </p>
              )}
            </dd>
          </div>
        ))}
      </dl>
      </div>
    </>
  );
}
