import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "next/link";
import { GlyphTile } from "@/components/ui/Glyph";
import { notFound } from "next/navigation";
import { buildPlan, getPreset, presets } from "@/lib/workouts/plan";
import PlanView from "@/components/workouts/PlanView";
import PrintButton from "@/components/workouts/PrintButton";
import ExportButtons from "@/components/workouts/ExportButtons";
import { planFileName, planToText } from "@/lib/workouts/export";
import { site } from "@/lib/site";
import PresetCard from "@/components/workouts/PresetCard";
import { pageMetadata } from "@/lib/metadata";

/* An address that was not built ahead of time waits for its real answer, so an unknown one
   gets a proper "not found" (404) on the very first request and not an empty page shell. */
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return presets.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/workouts/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const preset = getPreset(slug);
  if (!preset) return {};
  return pageMetadata({
    title: preset.name,
    description: `${preset.blurb} ${preset.forWho}`,
    path: `/workouts/${preset.slug}`,
  });
}

export default async function PresetPlanPage({ params }: PageProps<"/workouts/[slug]">) {
  const { slug } = await params;
  const preset = getPreset(slug);
  if (!preset) notFound();
  const plan = buildPlan(preset.input);
  const others = presets.filter((p) => p.slug !== preset.slug).slice(0, 3);

  return (
    <div className="container-page">
      <div className="py-10 md:py-12">
        <Breadcrumbs
          trail={[
            { name: "Workouts", href: "/workouts" },
            { name: preset.name, href: `/workouts/${preset.slug}` },
          ]}
        />
        <div className="mb-7" />

        <div className="mb-8 max-w-3xl">
          <div className="mb-4">
            <GlyphTile name={preset.icon} size="lg" />
          </div>
          <h1 className="mb-3 text-[2.1rem] leading-[1.12] md:text-5xl">{preset.name}</h1>
          <p className="text-xl text-ink-soft mb-2">{preset.blurb}</p>
          <p className="text-ink-soft">
            <span className="font-semibold text-ink">Best for:</span> {preset.forWho}
          </p>
        </div>

        <div className="no-print mb-10 flex flex-wrap items-center gap-3">
          <Link
            href="/workouts/plan-finder"
            className="btn btn-primary"
          >
            Adjust it to me
          </Link>
          <PrintButton />
          <ExportButtons text={planToText(plan, site.url)} fileName={planFileName(plan)} />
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
