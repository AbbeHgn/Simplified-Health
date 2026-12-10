import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import PlanFinder from "@/components/workouts/PlanFinder";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Plan finder: a workout plan that fits your week",
  description:
    "Answer a few quick questions about your goal, schedule, experience and equipment, and get a full training week with exercises, sets, reps, alternatives and a protein target.",
  path: "/workouts/plan-finder",
});

export default function PlanFinderPage() {
  return (
    <div className="container-page">
      <div className="py-10 md:py-12">
        <Breadcrumbs
          trail={[
            { name: "Workouts", href: "/workouts" },
            { name: "Plan finder", href: "/workouts/plan-finder" },
          ]}
        />
        <div className="mb-7" />
        <header className="no-print max-w-3xl mb-10">
          <h1 className="text-3xl md:text-4xl mb-4">Find a plan that fits your week</h1>
          <p className="text-xl text-ink-soft">
            Seven quick questions, about a minute. You get a full week of training with exercises, sets
            and reps, plus eating, walking and sleep pointers, with the studies behind the main rules.
            You can swap exercises, print the plan or save it as text.
          </p>
          <noscript>
            <p className="mt-4 rounded-lg bg-warn-bg p-4 text-base text-warn">
              The plan finder needs JavaScript, which is switched off in your browser. The{" "}
              <Link href="/workouts" className="underline">
                ready-made plans
              </Link>{" "}
              work without it.
            </p>
          </noscript>
        </header>
        <PlanFinder />
      </div>
    </div>
  );
}
