import type { Metadata } from "next";
import Link from "next/link";
import ProteinCalculator from "@/components/tools/ProteinCalculator";
import ToolPage from "@/components/tools/ToolPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Daily protein estimator",
  description: "Estimate how much protein a day fits your body weight and goal, with the published sources behind each range.",
  path: "/tools/protein",
});

export default function ProteinToolPage() {
  return (
    <ToolPage
      slug="protein"
      lead="A rough daily protein range from your body weight and what you are aiming for. Each range comes from a named, published source."
      method={
        <>
          <p>
            Protein advice is given per kilogram of body weight. The calculator multiplies your weight by the range that
            fits the situation you picked, and rounds to the nearest 5 grams.
          </p>
          <ul>
            <li>
              <strong>General health: 0.83 g per kg a day.</strong> The level a joint WHO, FAO and UNU expert report
              describes as enough for nearly all healthy adults.
            </li>
            <li>
              <strong>Aged 65 or over: 1.0 to 1.2 g per kg a day.</strong> Recommended by an international expert group
              (PROT-AGE) to help older people keep muscle.
            </li>
            <li>
              <strong>Strength training to build muscle: 1.6 to 2.2 g per kg a day.</strong> From a pooled analysis of
              49 trials. We explain that study, and how uncertain the 1.6 figure is, in{" "}
              <Link href="/articles/how-much-protein-do-you-really-need">our summary of it</Link>.
            </li>
          </ul>
          <p>
            Example: at 70 kg, building muscle, 70 × 1.6 = 112 and 70 × 2.2 = 154, shown as 110 to 155 grams a day.
          </p>
        </>
      }
      limits={
        <ul>
          <li>These figures were worked out for healthy adults. They do not apply to children or during pregnancy.</li>
          <li>
            People with kidney disease are often advised to limit protein. If that is you, follow your own doctor&apos;s
            advice, not this page.
          </li>
          <li>
            The sums use total body weight, as the sources do. The sources did not work their figures out for people
            carrying a lot of body fat, so the result may be too high for them.
          </li>
          <li>For building muscle, the pooled trials found no further gain in muscle above about 1.6 g per kg a day. More is not automatically better.</li>
        </ul>
      }
    >
      <ProteinCalculator />
    </ToolPage>
  );
}
