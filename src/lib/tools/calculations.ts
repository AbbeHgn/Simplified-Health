/**
 * The arithmetic behind the calculators in /tools.
 *
 * Each function is a published equation or a published range, applied as
 * written. Sources are listed in `references.ts` and shown on every tool page.
 * Results are estimates for healthy adults, and each function returns ranges
 * where the source gives a range. Nothing here stores or sends anything.
 */

// ---------- Units ----------

export const LB_PER_KG = 2.2046226218;
export const CM_PER_INCH = 2.54;

export const kgFromLb = (lb: number) => lb / LB_PER_KG;
export const lbFromKg = (kg: number) => kg * LB_PER_KG;
export const cmFromFeetInches = (feet: number, inches: number) => (feet * 12 + inches) * CM_PER_INCH;

/** Rounds to a step, for example the nearest 10 kcal or 2.5 kg. */
export const roundTo = (value: number, step: number) => Math.round(value / step) * step;

// ---------- Input limits ----------

/** The calculators are for adults. The limits are wide enough for real people and narrow enough to catch typos. */
export const limits = {
  age: { min: 18, max: 90 },
  weightKg: { min: 35, max: 250 },
  heightCm: { min: 130, max: 230 },
  restingHr: { min: 30, max: 110 },
  reps: { min: 1, max: 10 },
  liftKg: { min: 1, max: 500 },
} as const;

export type Limit = { min: number; max: number };

/** A message for a value outside its limits, or null when it is fine. */
export function outOfRange(value: number, limit: Limit, name: string, unit: string): string | null {
  if (!Number.isFinite(value)) return `Enter ${name} as a number.`;
  if (value < limit.min || value > limit.max) {
    return `${name[0].toUpperCase()}${name.slice(1)} should be between ${limit.min} and ${limit.max} ${unit}.`;
  }
  return null;
}

// ---------- Energy: resting use and daily needs ----------

export type Sex = "female" | "male";

/**
 * Resting energy use in kcal a day, by the Mifflin-St Jeor equation (1990):
 * 10 x weight (kg) + 6.25 x height (cm) - 5 x age (years), then +5 for men
 * or -161 for women.
 */
export function restingEnergy(input: { sex: Sex; weightKg: number; heightCm: number; age: number }): number {
  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  return base + (input.sex === "male" ? 5 : -161);
}

/**
 * Physical activity levels from the FAO/WHO/UNU report on human energy
 * requirements (2004). Daily energy use is resting use times this level. The
 * report gives each lifestyle a range, not one number, and so do we.
 */
export const activityLevels = [
  {
    id: "light",
    name: "Mostly sitting",
    description: "Desk work or study, little walking, no regular exercise or only light exercise.",
    low: 1.4,
    high: 1.69,
  },
  {
    id: "active",
    name: "Active",
    description: "On your feet for much of the day, or a sitting job plus about an hour of moderate to hard exercise most days.",
    low: 1.7,
    high: 1.99,
  },
  {
    id: "very-active",
    name: "Very active",
    description: "Hard physical work for most of the day, or several hours of hard training most days.",
    low: 2.0,
    high: 2.4,
  },
] as const;

export type ActivityId = (typeof activityLevels)[number]["id"];

export type EnergyEstimate = {
  /** Resting energy use, kcal a day, to the nearest 10 */
  resting: number;
  /** Daily energy use for the chosen lifestyle, kcal a day, to the nearest 50 */
  dailyLow: number;
  dailyHigh: number;
};

export function energyNeeds(input: { sex: Sex; weightKg: number; heightCm: number; age: number; activity: ActivityId }): EnergyEstimate {
  const resting = restingEnergy(input);
  const level = activityLevels.find((l) => l.id === input.activity) ?? activityLevels[0];
  return {
    resting: roundTo(resting, 10),
    dailyLow: roundTo(resting * level.low, 50),
    dailyHigh: roundTo(resting * level.high, 50),
  };
}

// ---------- Protein ----------

export const proteinSituations = [
  {
    id: "general",
    name: "General health",
    description: "Healthy adult, not training to build muscle.",
    /** g per kg of body weight a day */
    low: 0.83,
    high: 0.83,
    basis: "The level the WHO, FAO and UNU report (2007) describes as enough for nearly all healthy adults.",
    source: "who-protein",
  },
  {
    id: "older",
    name: "Aged 65 or over",
    description: "Healthy older adult.",
    low: 1.0,
    high: 1.2,
    basis: "The range an international expert group (PROT-AGE, 2013) recommends for healthy people over 65, to help keep muscle.",
    source: "prot-age",
  },
  {
    id: "muscle",
    name: "Strength training to build muscle",
    description: "Lifting weights regularly and wanting to gain muscle.",
    low: 1.6,
    high: 2.2,
    basis:
      "In a pooled analysis of 49 trials (Morton and colleagues, 2018), gains in muscle seemed to level off at about 1.6 g per kg a day. That point is uncertain (it could lie anywhere from about 1.0 to 2.2), and the authors suggest aiming nearer 2.2 to make the most of training.",
    source: "morton-protein",
  },
] as const;

export type ProteinSituationId = (typeof proteinSituations)[number]["id"];

export type ProteinEstimate = { lowGrams: number; highGrams: number; lowPerKg: number; highPerKg: number };

/** Grams of protein a day, to the nearest 5 g. */
export function proteinNeeds(input: { weightKg: number; situation: ProteinSituationId }): ProteinEstimate {
  const s = proteinSituations.find((p) => p.id === input.situation) ?? proteinSituations[0];
  return {
    lowGrams: roundTo(input.weightKg * s.low, 5),
    highGrams: roundTo(input.weightKg * s.high, 5),
    lowPerKg: s.low,
    highPerKg: s.high,
  };
}

// ---------- One-repetition maximum ----------

export type OneRepMax = {
  /** Epley (1985): weight x (1 + reps / 30) */
  epley: number;
  /** Brzycki (1993): weight x 36 / (37 - reps) */
  brzycki: number;
  low: number;
  high: number;
};

/**
 * The heaviest weight someone could probably lift once, estimated from a set
 * taken close to the limit. With one repetition the answer is the weight
 * itself. The two equations give the same answer at 10 repetitions and are
 * furthest apart at 4 to 5. The calculator stops at 10 because we have not
 * checked how well either holds for longer sets.
 */
export function oneRepMax(input: { weight: number; reps: number }): OneRepMax {
  const { weight, reps } = input;
  if (reps <= 1) return { epley: weight, brzycki: weight, low: weight, high: weight };
  const epley = weight * (1 + reps / 30);
  const brzycki = (weight * 36) / (37 - reps);
  return { epley, brzycki, low: Math.min(epley, brzycki), high: Math.max(epley, brzycki) };
}

/** Working weights as shares of the estimate, rounded down to what can be loaded on a bar. */
export function percentTable(oneRm: number, step: number, percents: readonly number[] = [90, 85, 80, 75, 70, 65, 60]) {
  return percents.map((percent) => ({ percent, weight: Math.floor((oneRm * percent) / 100 / step) * step }));
}

// ---------- Heart rate zones ----------

/** Highest heart rate predicted from age: 208 - 0.7 x age (Tanaka and colleagues, 2001). */
export const predictedMaxHeartRate = (age: number) => 208 - 0.7 * age;

/**
 * Intensity bands from the American College of Sports Medicine position stand
 * (2011). `reserve` is a share of heart rate reserve (highest minus resting),
 * used when the resting rate is known. `max` is a share of the highest rate.
 * The `feel` lines for moderate and vigorous are the talk test as the US
 * Centers for Disease Control and Prevention describes it. That page says
 * nothing about light activity, so the light line claims nothing.
 */
export const intensityBands = [
  { id: "light", name: "Light", feel: "Easier than moderate.", reserve: [0.3, 0.39], max: [0.57, 0.63] },
  { id: "moderate", name: "Moderate", feel: "You can talk, but not sing.", reserve: [0.4, 0.59], max: [0.64, 0.76] },
  { id: "vigorous", name: "Vigorous", feel: "You can only say a few words at a time.", reserve: [0.6, 0.89], max: [0.77, 0.95] },
] as const;

export type HeartRateZones = {
  maxHeartRate: number;
  method: "reserve" | "max";
  zones: { id: string; name: string; feel: string; low: number; high: number }[];
};

export function heartRateZones(input: { age: number; restingHr?: number }): HeartRateZones {
  const max = predictedMaxHeartRate(input.age);
  const resting = input.restingHr;
  const useReserve = resting !== undefined && Number.isFinite(resting) && resting < max;
  return {
    maxHeartRate: Math.round(max),
    method: useReserve ? "reserve" : "max",
    zones: intensityBands.map((band) => {
      const [low, high] = useReserve ? band.reserve : band.max;
      const at = (share: number) => Math.round(useReserve ? resting + share * (max - resting) : share * max);
      return { id: band.id, name: band.name, feel: band.feel, low: at(low), high: at(high) };
    }),
  };
}
