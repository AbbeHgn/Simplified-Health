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
};

export type PlannedExercise = {
  slot: Slot;
  name: string;
  cue: string;
  sets: number;
  reps: string;
  rest: string;
  compound: boolean;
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

export type Plan = {
  input: PlanInput;
  title: string;
  splitName: string;
  summary: string;
  days: PlannedDay[];
  volume: MuscleVolume[];
  effort: string;
  progression: string[];
  nutrition: string[];
  movement: string[];
  recovery: string[];
  notes: string[];
  evidence: EvidenceNote[];
};
