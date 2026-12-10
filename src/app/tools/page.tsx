import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ArrowRight, Dumbbell, Flame, HeartPulse, ListChecks, Scale } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { pageMetadata } from "@/lib/metadata";
import { tools } from "@/lib/tools/references";

export const metadata: Metadata = pageMetadata({
  title: "Tools: health and fitness calculators",
  description:
    "Simple calculators for protein, daily energy needs, one-rep max and heart rate zones. Each shows its method, its sources and its limits, and nothing you type is stored.",
  path: "/tools",
});

const icons = { protein: Scale, energy: Flame, "one-rep-max": Dumbbell, "heart-rate-zones": HeartPulse } as const;

export default function ToolsPage() {
  return (
    <>
      <PageHeader
        trail={[{ name: "Tools", href: "/tools" }]}
        eyebrow={`${tools.length} calculators`}
        title="Tools"
        lead="Small calculators for everyday questions about food and training. Each one shows how it works, where its numbers come from and what it cannot tell you. The results are estimates, and nothing you type is saved or sent anywhere."
        icon={<Activity aria-hidden className="h-6 w-6" />}
      />
      <div className="container-page py-10 md:py-12">
        <ul className="grid gap-5 md:grid-cols-2">
          {tools.map((tool) => {
            const Icon = icons[tool.slug];
            return (
              <li key={tool.slug}>
                <article className="card card-link relative flex h-full gap-4 p-5 md:p-6">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-tint text-link">
                    <Icon aria-hidden className="h-6 w-6" />
                  </span>
                  <div>
                    <h2 className="mb-1 text-[1.3rem] leading-snug">
                      <Link href={`/tools/${tool.slug}`} className="after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:text-link">
                        {tool.name}
                      </Link>
                    </h2>
                    <p className="text-ink-soft">{tool.short}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <section aria-labelledby="planner-h" className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4 rounded-xl border border-line bg-surface p-5 md:p-6">
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-tint text-link">
            <ListChecks aria-hidden className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1 basis-64">
            <h2 id="planner-h" className="mb-1 text-[1.3rem]">
              Looking for a training plan?
            </h2>
            <p className="text-ink-soft">The workout plan finder builds a weekly plan from your goal, your time and the equipment you have.</p>
          </div>
          <Link href="/workouts/plan-finder" className="btn btn-primary">
            Find my workout
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </section>

        <section aria-labelledby="rules-h" className="prose-cozy mt-12 max-w-[44rem]">
          <h2 id="rules-h">How we build these</h2>
          <ul>
            <li>Every equation and range comes from a published source, listed on the tool&apos;s page.</li>
            <li>Results are shown as ranges where the science gives a range. A single exact-looking number would be false precision.</li>
            <li>No tool gives a weight-loss calorie target, a maximum lift to attempt or anything else that could push someone towards harm.</li>
            <li>What you type stays in your browser. It is not stored, sent or put in the page address.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
