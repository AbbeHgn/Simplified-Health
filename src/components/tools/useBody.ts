"use client";

import { useState } from "react";
import { cmFromFeetInches, kgFromLb, limits, outOfRange } from "@/lib/tools/calculations";
import { parseNumber, type UnitSystem } from "./fields";

/**
 * Weight and height fields in either unit system, converted to kg and cm.
 * Each field only reports a problem once something has been typed in it.
 */
export function useBody() {
  const [units, setUnits] = useState<UnitSystem>("metric");
  const [weight, setWeight] = useState("");
  const [height, setHeight] = useState("");
  const [feet, setFeet] = useState("");
  const [inches, setInches] = useState("");

  const weightTyped = parseNumber(weight);
  const weightKg = units === "metric" ? weightTyped : kgFromLb(weightTyped);
  const weightError =
    weight.trim() === ""
      ? null
      : units === "metric"
        ? outOfRange(weightTyped, limits.weightKg, "weight", "kg")
        : outOfRange(weightTyped, { min: 77, max: 550 }, "weight", "lb");

  const inchesTyped = inches.trim() === "" ? 0 : parseNumber(inches);
  const heightCm = units === "metric" ? parseNumber(height) : cmFromFeetInches(parseNumber(feet), inchesTyped);
  const heightTouched = units === "metric" ? height.trim() !== "" : feet.trim() !== "";
  const heightError = !heightTouched
    ? null
    : units === "imperial" && (!Number.isFinite(inchesTyped) || inchesTyped >= 12)
      ? "Inches should be a number from 0 to 11."
      : outOfRange(heightCm, limits.heightCm, "height", "cm") && units === "imperial"
        ? "Height should be between 4 ft 4 in and 7 ft 6 in."
        : outOfRange(heightCm, limits.heightCm, "height", "cm");

  return {
    units,
    setUnits,
    weight,
    setWeight,
    height,
    setHeight,
    feet,
    setFeet,
    inches,
    setInches,
    weightKg,
    heightCm,
    weightError,
    heightError,
    weightReady: weight.trim() !== "" && weightError === null,
    heightReady: heightTouched && heightError === null,
  };
}
