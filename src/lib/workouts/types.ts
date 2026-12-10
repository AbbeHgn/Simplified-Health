export type Goal = "muscle" | "strength" | "fat-loss" | "health";
export type Level = "beginner" | "intermediate" | "advanced";
export type Equipment = "gym" | "dumbbells" | "bodyweight";
export type Minutes = 30 | 45 | 60 | 75;
export type Days = 2 | 3 | 4 | 5 | 6;

export type Muscle =
  | "chest"
  | "back"
  | "shoulders"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "biceps"
  | "triceps"
  | "calves"
  | "core";

export type Slot =
  | "squat"
  | "hinge"
  | "single-leg"
  | "push-h"
  | "push-v"
  | "pull-h"
  | "pull-v"
  | "chest-iso"
  | "lateral"
  | "rear-delt"
  | "biceps"
  | "triceps"
  | "calves"
  | "core"
  | "ham-curl"
  | "quad-iso";

export type PlanInput = {
  goal: Goal;
  level: Level;
  days: Days;
  minutes: Minutes;
  equipment: Equipment;
  /** Optional body details, used only for the protein target and safety notes. */
  weightKg?: number;
  heightCm?: number;
  age?: number;
  /** One muscle to give extra sets, where the session length allows it. */
  priority?: Muscle;
  /** Exercises the reader swapped for the alternative, as "dayNumber-slot" keys (see PlannedExercise.key). */
  swaps?: string[];
};

export type PlannedExercise = {
  /** Where this exercise sits in the week: day number (from 0) and movement, such as "0-squat". */
  key: string;
  slot: Slot;
  name: string;
  cue: string;
  sets: number;
  reps: string;
  rest: string;
  compound: boolean;
  /** Another exercise for the same movement and equipment, when the session does not already hold it. */
  alternative?: { name: string; cue: string };
  /** True when the reader swapped the standard exercise for this one. */
  swapped?: boolean;
  /** True when this exercise got one more set because it trains the priority muscle. */
  extraSet?: boolean;
};

export type PlannedDay = {
  name: string;
  weekday: string;
  focus: string;
  exercises: PlannedExercise[];
  estimatedMinutes: number;
};

export type MuscleVolume = {
  muscle: Muscle;
  label: string;
  sets: number;
  band: "light" | "solid" | "strong";
};

export type EvidenceNote = {
  title: string;
  text: string;
  /** Internal article path or external study link */
  href: string;
  external?: boolean;
};

export type PriorityNote = {
  muscle: Muscle;
  label: string;
  /** Sets a week for this muscle in the plan, counted like the weekly chart */
  sets: number;
  /** How many more that is than the same plan without a priority */
  extraSets: number;
  /** Exercises of the standard plan that were left out to make room (each name once) */
  dropped: string[];
  /** Exercises for this muscle that the standard plan had no time for (each name once) */
  added: string[];
};

export type Plan = {
  input: PlanInput;
  title: string;
  splitName: string;
  summary: string;
  days: PlannedDay[];
  volume: MuscleVolume[];
  /** Present only when the reader picked a muscle to prioritise */
  priority?: PriorityNote;
  effort: string;
  progression: string[];
  nutrition: string[];
  movement: string[];
  recovery: string[];
  notes: string[];
  evidence: EvidenceNote[];
};
