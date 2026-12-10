"use client";

import { useState } from "react";
import { limits, oneRepMax, outOfRange, percentTable, roundTo } from "@/lib/tools/calculations";
import { Choice, Figure, NumberField, ResultPanel, parseNumber } from "./fields";

type Unit = "kg" | "lb";

export default function OneRepMaxCalculator() {
  const [unit, setUnit] = useState<Unit>("kg");
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");

  const weightNumber = parseNumber(weight);
  const repsNumber = parseNumber(reps);
  const weightLimit = unit === "kg" ? limits.liftKg : { min: 2, max: 1100 };
  const weightError = weight.trim() === "" ? null : outOfRange(weightNumber, weightLimit, "the weight", unit);
  const repsError =
    reps.trim() === ""
      ? null
      : !Number.isInteger(repsNumber)
        ? "Enter repetitions as a whole number."
        : repsNumber > limits.reps.max
          ? "Use a set of 10 repetitions or fewer. With more than that the estimate is too unreliable to show."
          : outOfRange(repsNumber, limits.reps, "repetitions", "");
  const ready = weight.trim() !== "" && reps.trim() !== "" && weightError === null && repsError === null;
  const result = ready ? oneRepMax({ weight: weightNumber, reps: repsNumber }) : null;
  const step = unit === "kg" ? 2.5 : 5;
  const show = (n: number) => String(roundTo(n, 0.5));
  const middle = result ? (result.low + result.high) / 2 : 0;

  return (
    <form className="space-y-6" onSubmit={(e) => e.preventDefault()} noValidate>
      <Choice
        legend="Units"
        columns
        value={unit}
        onChange={setUnit}
        options={[
          { id: "kg", name: "Kilograms" },
          { id: "lb", name: "Pounds" },
        ]}
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <NumberField label="Weight lifted" unit={unit} value={weight} onChange={setWeight} error={weightError} hint="Bar and plates together." />
        <NumberField
          label="Repetitions"
          unit="reps"
          value={reps}
          onChange={setReps}
          error={repsError}
          whole
          hint="From a set where you could not have done more than one or two extra."
        />
      </div>
      <ResultPanel ready={ready}>
        {result && (
          <>
            <Figure
              label="Estimated one-rep max"
              value={result.low === result.high ? show(result.low) : `${show(result.low)} to ${show(result.high)}`}
              unit={unit}
              note={
                repsNumber === 1
                  ? "With one repetition, the weight you lifted is the estimate."
                  : `Two equations, two answers: ${show(result.brzycki)} ${unit} (Brzycki) and ${show(result.epley)} ${unit} (Epley). The truth is probably near this range, not exactly in it.`
              }
            />
            <div className="mt-5 overflow-x-auto">
              <table className="w-full max-w-sm text-left text-[0.95rem]">
                <caption className="mb-2 text-left font-semibold text-ink">
                  Working weights from the middle of that range, rounded down to the nearest {step} {unit}
                </caption>
                <thead>
                  <tr className="border-b border-line-strong text-ink-soft">
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Share of one-rep max
                    </th>
                    <th scope="col" className="py-2 font-semibold">
                      Weight
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {percentTable(middle, step).map((row) => (
                    <tr key={row.percent} className="border-b border-line last:border-0">
                      <th scope="row" className="py-2 pr-4 font-normal text-ink">
                        {row.percent}%
                      </th>
                      <td className="py-2 tabular-nums text-ink">
                        {row.weight} {unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-ink-soft">
              Treat this as a starting point for choosing training weights. It is not a weight to load on the bar and
              try for one repetition.
            </p>
          </>
        )}
      </ResultPanel>
    </form>
  );
}
