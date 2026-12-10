"use client";

import { useState } from "react";
import { lbFromKg, proteinNeeds, proteinSituations, type ProteinSituationId } from "@/lib/tools/calculations";
import { Choice, Figure, NumberField, ResultPanel, UnitSwitch } from "./fields";
import { useBody } from "./useBody";

export default function ProteinCalculator() {
  const body = useBody();
  const [situation, setSituation] = useState<ProteinSituationId>("general");
  const chosen = proteinSituations.find((s) => s.id === situation) ?? proteinSituations[0];
  const ready = body.weightReady;
  const result = ready ? proteinNeeds({ weightKg: body.weightKg, situation }) : null;
  const range = result ? (result.lowGrams === result.highGrams ? `${result.lowGrams}` : `${result.lowGrams} to ${result.highGrams}`) : "";
  const perKg = chosen.low === chosen.high ? `${chosen.low}` : `${chosen.low} to ${chosen.high}`;

  return (
    <form className="space-y-6" onSubmit={(e) => e.preventDefault()} noValidate>
      <UnitSwitch value={body.units} onChange={body.setUnits} />
      <NumberField
        label="Body weight"
        unit={body.units === "metric" ? "kg" : "lb"}
        value={body.weight}
        onChange={body.setWeight}
        error={body.weightError}
      />
      <Choice legend="Which fits you best?" options={proteinSituations} value={situation} onChange={setSituation} />
      <ResultPanel ready={ready}>
        {result && (
          <>
            <Figure
              label="Protein a day"
              value={range}
              unit="grams"
              note={`That is ${perKg} g for each kg of body weight${
                body.units === "imperial" ? ` (your weight is about ${Math.round(body.weightKg)} kg, or ${Math.round(lbFromKg(body.weightKg))} lb)` : ""
              }.`}
            />
            <p className="mt-4 text-ink-soft">
              <span className="font-semibold text-ink">Where this comes from:</span> {chosen.basis}
            </p>
            <p className="mt-3 text-ink-soft">
              This is a rough guide, not a target you must hit. Food labels and portions are imprecise too, so being
              10 or 20 g off on a given day does not matter.
            </p>
          </>
        )}
      </ResultPanel>
    </form>
  );
}
