"use client";

import { useState } from "react";
import { heartRateZones, limits, outOfRange } from "@/lib/tools/calculations";
import { Figure, NumberField, ResultPanel, parseNumber } from "./fields";

export default function HeartRateCalculator() {
  const [age, setAge] = useState("");
  const [resting, setResting] = useState("");

  const ageNumber = parseNumber(age);
  const restingNumber = parseNumber(resting);
  const ageError = age.trim() === "" ? null : outOfRange(ageNumber, limits.age, "age", "years");
  const restingError = resting.trim() === "" ? null : outOfRange(restingNumber, limits.restingHr, "resting heart rate", "beats a minute");
  const ready = age.trim() !== "" && ageError === null && restingError === null;
  const result = ready ? heartRateZones({ age: ageNumber, restingHr: resting.trim() === "" ? undefined : restingNumber }) : null;

  return (
    <form className="space-y-6" onSubmit={(e) => e.preventDefault()} noValidate>
      <div className="grid gap-6 sm:grid-cols-2">
        <NumberField label="Age" unit="years" value={age} onChange={setAge} error={ageError} whole hint="For adults aged 18 to 90." />
        <NumberField
          label="Resting heart rate"
          unit="bpm"
          value={resting}
          onChange={setResting}
          error={restingError}
          whole
          optional
          hint="Counted sitting quietly, ideally just after waking. Leave empty if you do not know it."
        />
      </div>
      <ResultPanel ready={ready}>
        {result && (
          <>
            <Figure
              label="Predicted highest heart rate"
              value={String(result.maxHeartRate)}
              unit="beats a minute"
              note="An average for people your age. Your real maximum can be noticeably higher or lower."
            />
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-[0.95rem]">
                <caption className="mb-2 text-left font-semibold text-ink">
                  Heart rate ranges, {result.method === "reserve" ? "using your resting heart rate" : "from the predicted maximum only"}
                </caption>
                <thead>
                  <tr className="border-b border-line-strong text-ink-soft">
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Intensity
                    </th>
                    <th scope="col" className="py-2 pr-4 font-semibold">
                      Beats a minute
                    </th>
                    <th scope="col" className="py-2 font-semibold">
                      How it feels
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {result.zones.map((zone) => (
                    <tr key={zone.id} className="border-b border-line last:border-0">
                      <th scope="row" className="py-2.5 pr-4 font-semibold text-ink">
                        {zone.name}
                      </th>
                      <td className="py-2.5 pr-4 tabular-nums text-ink">
                        {zone.low} to {zone.high}
                      </td>
                      <td className="py-2.5 text-ink-soft">{zone.feel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-ink-soft">
              If the numbers and the &quot;how it feels&quot; column disagree, go by how it feels. The numbers are
              only an average for your age, and the talk test needs no numbers at all.
            </p>
          </>
        )}
      </ResultPanel>
    </form>
  );
}
