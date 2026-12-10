import type { Metadata } from "next";
import Link from "next/link";
import OneRepMaxCalculator from "@/components/tools/OneRepMaxCalculator";
import ToolPage from "@/components/tools/ToolPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "One-rep max estimator",
  description: "Estimate your one-repetition maximum from a set of up to 10 repetitions, using the Epley and Brzycki equations, without a risky maximal test.",
  path: "/tools/one-rep-max",
});

export default function OneRepMaxToolPage() {
  return (
    <ToolPage
      slug="one-rep-max"
      lead="Estimate the most you could lift once from a set you have already done, so you never need to test it. Useful when a plan gives weights as a share of your maximum."
      method={
        <>
          <p>Two well-known equations turn a weight and a number of repetitions into an estimated maximum:</p>
          <ul>
            <li>
              <strong>Epley:</strong> weight × (1 + repetitions ÷ 30)
            </li>
            <li>
              <strong>Brzycki:</strong> weight × 36 ÷ (37 − repetitions)
            </li>
          </ul>
          <p>
            They rarely agree exactly, so we show both as a range. Example: 100 kg for 5 repetitions gives 100 × 36 ÷ 32
            = 112.5 kg (Brzycki) and 100 × (1 + 5 ÷ 30) = 116.7 kg (Epley).
          </p>
          <p>
            The table of working weights takes the middle of that range and rounds each weight down to the nearest 2.5
            kg or 5 lb, the smallest step most bars can be loaded in. Rounding down is the cautious direction.
          </p>
        </>
      }
      limits={
        <ul>
          <li>
            The estimate is only as good as the set behind it. If you stopped with several repetitions to spare, your
            real maximum is higher than shown.
          </li>
          <li>
            The calculator stops at 10 repetitions. We have not checked how well these equations hold for longer sets, so it does not offer them.
          </li>
          <li>An equation cannot know the exercise or the person, so treat the result as a rough guide, not a measurement.</li>
          <li>
            Do not use the result as a weight to attempt for a single repetition. Heavy single lifts need a warm-up,
            good technique and a spotter or safety bars. See the <Link href="/workouts/exercises">exercise guide</Link>{" "}
            for technique basics.
          </li>
        </ul>
      }
    >
      <OneRepMaxCalculator />
    </ToolPage>
  );
}
