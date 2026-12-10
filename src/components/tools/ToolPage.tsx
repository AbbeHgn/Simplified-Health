import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { referencesFor, tools, type ToolSlug } from "@/lib/tools/references";

/**
 * The frame every calculator page shares: the calculator first, then how it
 * works, its limits, its sources and the other tools.
 */
export default function ToolPage({
  slug,
  lead,
  children,
  method,
  limits,
}: {
  slug: ToolSlug;
  lead: string;
  /** The calculator itself */
  children: React.ReactNode;
  /** How the result is worked out, in plain words */
  method: React.ReactNode;
  /** What the result cannot tell you, and who should not rely on it */
  limits: React.ReactNode;
}) {
  const tool = tools.find((t) => t.slug === slug) ?? tools[0];
  const references = referencesFor(tool.references);
  const others = tools.filter((t) => t.slug !== slug);
  return (
    <>
      <PageHeader
        trail={[
          { name: "Tools", href: "/tools" },
          { name: tool.name, href: `/tools/${tool.slug}` },
        ]}
        eyebrow="Calculator"
        title={tool.name}
        lead={lead}
      />
      <div className="container-page py-10 md:py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-14">
          <div className="min-w-0 max-w-[44rem] space-y-10">
            <section aria-label="Calculator" className="card p-5 md:p-7">
              <noscript>
                <p className="mb-5 rounded-lg bg-warn-bg p-4 text-warn">
                  This calculator needs JavaScript, which is switched off in your browser. The method below shows how to
                  work the result out by hand.
                </p>
              </noscript>
              {children}
            </section>

            <section aria-labelledby="method-h" className="prose-cozy">
              <h2 id="method-h">How this is calculated</h2>
              {method}
            </section>

            <section aria-labelledby="limits-h" className="prose-cozy">
              <h2 id="limits-h">Limits and safety</h2>
              {limits}
              <p>
                The result is an estimate, not a prescription, and this page is not medical advice. If you are pregnant,
                under 18, have a medical condition or take medication that affects your heart, weight or kidneys, ask a
                doctor or a registered dietitian instead of relying on a calculator.
              </p>
            </section>

            <section aria-labelledby="references-h">
              <h2 id="references-h" className="mb-3 text-[1.35rem]">
                Sources
              </h2>
              <ol className="ml-5 list-decimal space-y-3 text-[0.95rem] text-ink-soft marker:text-ink-faint">
                {references.map((ref) => (
                  <li key={ref.id}>
                    {ref.citation}{" "}
                    {ref.url && (
                      <a href={ref.url} className="break-words text-link underline underline-offset-2" rel="noopener noreferrer">
                        Open the source
                      </a>
                    )}
                    {ref.note && <span className="block text-ink-faint">{ref.note}</span>}
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="space-y-6 lg:pt-1">
            <div className="rounded-xl border border-line bg-surface p-5">
              <p className="mb-2 flex items-center gap-2 font-semibold text-ink">
                <ShieldCheck aria-hidden className="h-5 w-5 text-link" />
                Private by design
              </p>
              <p className="text-[0.95rem] text-ink-soft">
                The numbers you type are used in your browser only. They are not saved, not sent to us and not put in
                the page address. Reload the page and they are gone.
              </p>
            </div>
            <nav aria-label="Other tools" className="rounded-xl border border-line bg-surface p-5">
              <p className="mb-3 font-semibold text-ink">Other tools</p>
              <ul className="space-y-1">
                {others.map((t) => (
                  <li key={t.slug}>
                    <Link href={`/tools/${t.slug}`} className="flex min-h-11 items-center justify-between gap-2 rounded-md text-link hover:underline">
                      {t.name}
                      <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/workouts/plan-finder" className="flex min-h-11 items-center justify-between gap-2 rounded-md text-link hover:underline">
                    Workout plan finder
                    <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
                  </Link>
                </li>
              </ul>
            </nav>
          </aside>
        </div>
      </div>
    </>
  );
}
