import type { Metadata } from "next";
import Link from "next/link";
import PlanFinder from "@/components/workouts/PlanFinder";

export const metadata: Metadata = {
  title: "Plan finder: a workout plan that fits your week",
  description:
    "Answer six quick questions about your goal, schedule, experience and equipment, and get a full training week with exercises, sets, reps and a protein target.",
  alternates: { canonical: "/workouts/plan-finder" },
};

export default function PlanFinderPage() {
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
          <span>Plan finder</span>
        </nav>
        <header className="no-print max-w-3xl mb-10">
          <h1 className="text-3xl md:text-4xl mb-4">Find a plan that fits your week</h1>
          <p className="text-xl text-ink-soft">
            Six quick questions, about a minute. You get a full week of training with exercises, sets
            and reps, plus eating, walking and sleep targets, all tied to the research.
          </p>
        </header>
        <PlanFinder />
      </div>
    </div>
  );
}
