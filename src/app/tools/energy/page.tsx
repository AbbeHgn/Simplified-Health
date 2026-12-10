import type { Metadata } from "next";
import EnergyCalculator from "@/components/tools/EnergyCalculator";
import ToolPage from "@/components/tools/ToolPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Energy needs estimator: calories per day",
  description:
    "Estimate the calories your body uses at rest (BMR) and over a whole day (TDEE) with the Mifflin-St Jeor equation and published activity ranges.",
  path: "/tools/energy",
});

export default function EnergyToolPage() {
  return (
    <ToolPage
      slug="energy"
      lead="Roughly how much energy your body uses at rest, often called BMR, and over a whole day, often called TDEE. Shown as a range, because that is as exact as an equation can honestly be."
      method={
        <>
          <p>
            <strong>Energy at rest</strong> uses the Mifflin-St Jeor equation, published in 1990 from measurements of
            498 healthy adults:
          </p>
          <ul>
            <li>Men: 10 × weight in kg + 6.25 × height in cm − 5 × age in years + 5</li>
            <li>Women: 10 × weight in kg + 6.25 × height in cm − 5 × age in years − 161</li>
          </ul>
          <p>
            <strong>Energy over a whole day</strong> is the resting figure multiplied by a physical activity level. A
            joint FAO, WHO and UNU report gives each lifestyle a range: 1.40 to 1.69 for mostly sitting, 1.70 to 1.99
            for active, and 2.00 to 2.40 for very active. We show both ends of the range, rounded to the nearest 50
            kcal.
          </p>
          <p>
            Example: a 30-year-old man, 80 kg and 180 cm, mostly sitting. At rest: 800 + 1,125 − 150 + 5 = 1,780 kcal.
            Over a day: 1,780 × 1.40 to 1,780 × 1.69, shown as 2,500 to 3,000 kcal.
          </p>
          <p>
            The equation asks for sex because it was built from separate measurements of men and women. It has no
            version for other cases, so pick the one that best matches your body, or look at both results.
          </p>
        </>
      }
      limits={
        <>
          <ul>
            <li>The equation was built from healthy adults. It was not tested on people unlike them, so expect it to be less reliable there.</li>
            <li>The activity range moves the result more than anything else you enter, and it is easy to misjudge. If you are between two, look at both.</li>
            <li>The result says what keeps weight steady. It is not a diet.</li>
          </ul>
          <p>
            <strong>On losing weight:</strong> weight goes down when you eat less energy than you use. We do not turn
            that into a calorie target, because a safe target depends on the person. The UK health guideline body NICE
            advises against restrictive diets that are nutritionally unbalanced, and treats diets of 800 to 1,200 kcal a
            day as something to consider only in specific circumstances. If you want to lose more than a little weight,
            a doctor or dietitian can set a target that fits you.
          </p>
        </>
      }
    >
      <EnergyCalculator />
    </ToolPage>
  );
}
