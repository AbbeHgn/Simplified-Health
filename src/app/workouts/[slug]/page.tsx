import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { buildPlan, getPreset, presets } from "@/lib/workouts/plan";
import PlanView from "@/components/workouts/PlanView";
import PrintButton from "@/components/workouts/PrintButton";
import PresetCard from "@/components/workouts/PresetCard";

export function generateStaticParams() {
  return presets.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/workouts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const preset = getPreset(slug);
  if (!preset) return {};
  return {
    title: preset.name,
    description: `${preset.blurb} ${preset.forWho}`,
    alternates: { canonical: `/workouts/${preset.slug}` },
  };
}

export default async function PresetPlanPage({ params }: PageProps<"/workouts/[slug]">) {
  const { slug } = await params;
  const preset = getPreset(slug);
  if (!preset) notFound();
  const plan = buildPlan(preset.input);
  const others = presets.filter((p) => p.slug !== preset.slug).slice(0, 3);

  return (
    <div className="mx-auto max-w-5xl px-5">
      <div className="py-10 md:py-12">
        <nav aria-label="Breadcrumb" className="no-print text-base text-ink-faint mb-6">
          <Link href="/workouts" className="font-semibold text-terracotta-deep hover:underline underline-offset-4">
            Workouts
          </Link>
          <span aria-hidden className="mx-2">
            ›
          </span>
          <span>{preset.name}</span>
        </nav>

        <div className="mb-8 max-w-3xl">
          <div className="text-4xl mb-3" aria-hidden>
            {preset.emoji}
          </div>
          <h1 className="text-3xl md:text-4xl mb-3">{preset.name}</h1>
          <p className="text-xl text-ink-soft mb-2">{preset.blurb}</p>
          <p className="text-ink-soft">
            <span className="font-semibold text-ink">Best for:</span> {preset.forWho}
          </p>
        </div>

        <div className="no-print mb-10 flex flex-wrap items-center gap-3">
          <Link
            href="/workouts/plan-finder"
            className="rounded-full bg-button px-5 py-2 text-base font-semibold text-white hover:bg-button-hover"
          >
            Adjust it to me
          </Link>
          <PrintButton />
        </div>

        <PlanView plan={plan} />
      </div>

      <section className="no-print pb-8">
        <h2 className="text-2xl mb-6">Other plans</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((p) => (
            <PresetCard key={p.slug} preset={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
