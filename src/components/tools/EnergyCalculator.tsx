"use client";

import { useState } from "react";
import { activityLevels, energyNeeds, limits, outOfRange, type ActivityId, type Sex } from "@/lib/tools/calculations";
import { Choice, Figure, NumberField, ResultPanel, UnitSwitch, parseNumber } from "./fields";
import { useBody } from "./useBody";

const format = (n: number) => n.toLocaleString("en-GB");

export default function EnergyCalculator() {
  const body = useBody();
  const [age, setAge] = useState("");
  const [sex, setSex] = useState<Sex>("female");
  const [activity, setActivity] = useState<ActivityId>("light");

  const ageNumber = parseNumber(age);
  const ageError = age.trim() === "" ? null : outOfRange(ageNumber, limits.age, "age", "years");
  const ready = body.weightReady && body.heightReady && age.trim() !== "" && ageError === null;
  const result = ready ? energyNeeds({ sex, weightKg: body.weightKg, heightCm: body.heightCm, age: ageNumber, activity }) : null;

  return (
    <form className="space-y-6" onSubmit={(e) => e.preventDefault()} noValidate>
      <UnitSwitch value={body.units} onChange={body.setUnits} />
      <div className="grid gap-6 sm:grid-cols-2">
        <NumberField label="Body weight" unit={body.units === "metric" ? "kg" : "lb"} value={body.weight} onChange={body.setWeight} error={body.weightError} />
        <NumberField label="Age" unit="years" value={age} onChange={setAge} error={ageError} whole hint="For adults aged 18 to 90." />
      </div>
      {body.units === "metric" ? (
        <NumberField label="Height" unit="cm" value={body.height} onChange={body.setHeight} error={body.heightError} />
      ) : (
        <div className="grid max-w-md grid-cols-2 gap-4">
          <NumberField label="Height, feet" unit="ft" value={body.feet} onChange={body.setFeet} error={body.heightError} whole />
          <NumberField label="and inches" unit="in" value={body.inches} onChange={body.setInches} whole optional />
        </div>
      )}
      <Choice
        legend="Sex, as used by the equation"
        columns
        value={sex}
        onChange={setSex}
        options={[
          { id: "female", name: "Female" },
          { id: "male", name: "Male" },
        ]}
      />
      <Choice legend="A typical day for you" options={activityLevels} value={activity} onChange={setActivity} />
      <ResultPanel ready={ready}>
        {result && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <Figure label="Energy used at rest" value={format(result.resting)} unit="kcal a day" note="What your body would use lying still all day." />
              <Figure
                label="Energy used over a whole day"
                value={`${format(result.dailyLow)} to ${format(result.dailyHigh)}`}
                unit="kcal a day"
                note="Eating around this much should keep your weight about the same."
              />
            </div>
            <p className="mt-4 text-ink-soft">
              The range is wide on purpose. An equation knows your weight, height, age and sex, but not how much of
              your weight is muscle, and how active a day really is varies a lot. Your own weight over a few weeks
              is a better guide than any calculator: a steady weight means you are eating about what you use.
            </p>
          </>
        )}
      </ResultPanel>
    </form>
  );
}
