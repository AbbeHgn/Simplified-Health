import type { Metadata } from "next";
import HeartRateCalculator from "@/components/tools/HeartRateCalculator";
import ToolPage from "@/components/tools/ToolPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Heart rate zone estimator",
  description: "Estimate heart rate ranges for light, moderate and vigorous exercise from your age, and from your resting heart rate if you know it.",
  path: "/tools/heart-rate-zones",
});

export default function HeartRateToolPage() {
  return (
    <ToolPage
      slug="heart-rate-zones"
      lead="Heart rate ranges for light, moderate and vigorous exercise at your age. Add your resting heart rate, if you know it, for ranges that fit you a little better."
      method={
        <>
          <p>
            <strong>Highest heart rate</strong> is predicted from age with the equation of Tanaka and colleagues: 208 −
            0.7 × age. It came from pooling 351 studies and was then checked in a separate group of adults.
          </p>
          <p>
            <strong>The ranges</strong> follow the intensity bands of the American College of Sports Medicine:
          </p>
          <ul>
            <li>
              <strong>With a resting heart rate,</strong> the bands are shares of your heart rate reserve, which is the
              gap between resting and highest rate (the Karvonen method): light 30 to 39%, moderate 40 to 59%, vigorous
              60 to 89%. Each is added on top of the resting rate.
            </li>
            <li>
              <strong>Without one,</strong> the bands are shares of the predicted highest rate: light 57 to 63%,
              moderate 64 to 76%, vigorous 77 to 95%.
            </li>
          </ul>
          <p>
            <strong>How it feels</strong> for moderate and vigorous effort is the talk test as the US Centers for
            Disease Control and Prevention describes it.
          </p>
          <p>
            Example: age 40 with a resting rate of 60. Highest rate: 208 − 28 = 180. Reserve: 180 − 60 = 120. Moderate
            is 60 + 0.40 × 120 to 60 + 0.59 × 120, which is 108 to 131 beats a minute.
          </p>
        </>
      }
      limits={
        <ul>
          <li>
            The predicted highest rate is an average for an age. Individuals differ, so your true ranges may sit above
            or below these.
          </li>
          <li>
            Some medicines, beta blockers in particular, slow the heart. If you take one, these ranges will not fit
            you. Go by how the effort feels and ask your doctor what is right for you.
          </li>
          <li>Wrist sensors can misread during exercise. A reading that looks wrong often is.</li>
          <li>
            Stop and get medical help for chest pain, fainting or unusual shortness of breath. If you have a heart
            condition, agree your limits with your doctor before using heart rate targets.
          </li>
        </ul>
      }
    >
      <HeartRateCalculator />
    </ToolPage>
  );
}
