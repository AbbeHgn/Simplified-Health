import type { GlyphName } from "@/components/ui/Glyph";
import { compoundSlots, library, slotMuscles } from "./exercises";
import type {
  Days,
  Equipment,
  EvidenceNote,
  Goal,
  Level,
  Minutes,
  Muscle,
  MuscleVolume,
  Plan,
  PlanInput,
  PlannedDay,
  PlannedExercise,
  PriorityNote,
  Slot,
} from "./types";

/* ------------------------------------------------------------------ */
/* Labels                                                              */
/* ------------------------------------------------------------------ */

export const goalLabel: Record<Goal, string> = {
  muscle: "Build muscle",
  strength: "Get stronger",
  "fat-loss": "Lose fat, keep muscle",
  health: "Stay healthy",
};

export const goalHint: Record<Goal, string> = {
  muscle: "More muscle size. Medium weights, plenty of sets.",
  strength: "Lift heavier. Lower reps, longer rests.",
  "fat-loss": "Hold on to muscle while you lose weight.",
  health: "Feel good, live long, keep it simple.",
};

export const levelLabel: Record<Level, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const levelHint: Record<Level, string> = {
  beginner: "New, or less than a year of regular training.",
  intermediate: "One to three years of steady training.",
  advanced: "More than three years, and progress is slow now.",
};

export const equipmentLabel: Record<Equipment, string> = {
  gym: "Full gym",
  dumbbells: "Dumbbells at home",
  bodyweight: "No equipment",
};

export const equipmentHint: Record<Equipment, string> = {
  gym: "Barbells, machines and cables.",
  dumbbells: "A pair of dumbbells, ideally adjustable, and a chair or bench.",
  bodyweight: "Just your body, a chair and a backpack.",
};

export const muscleLabel: Record<Muscle, string> = {
  chest: "Chest",
  back: "Back",
  shoulders: "Shoulders",
  quads: "Front thighs",
  hamstrings: "Back thighs",
  glutes: "Glutes",
  biceps: "Biceps",
  triceps: "Triceps",
  calves: "Calves",
  core: "Core",
};

export const muscleOrder: Muscle[] = [
  "chest",
  "back",
  "shoulders",
  "quads",
  "hamstrings",
  "glutes",
  "biceps",
  "triceps",
  "calves",
  "core",
];

/* ------------------------------------------------------------------ */
/* Weekly splits                                                       */
/* ------------------------------------------------------------------ */

/** A slot plus which of the two exercise options to use (0 or 1). */
type Pick = [Slot, 0 | 1];

type DayTemplate = { name: string; focus: string; picks: Pick[] };

/* Picks are listed most important first. Short sessions keep the top of the list. */
const fullA: DayTemplate = {
  name: "Full body A",
  focus: "Squat, push and row",
  picks: [
    ["squat", 0],
    ["push-h", 0],
    ["pull-h", 0],
    ["hinge", 0],
    ["lateral", 0],
    ["core", 0],
    ["triceps", 0],
    ["calves", 0],
  ],
};
const fullB: DayTemplate = {
  name: "Full body B",
  focus: "Hinge, overhead press and pull-down",
  picks: [
    ["hinge", 1],
    ["push-v", 0],
    ["pull-v", 0],
    ["single-leg", 0],
    ["push-h", 1],
    ["biceps", 0],
    ["core", 1],
    ["calves", 1],
  ],
};
const fullC: DayTemplate = {
  name: "Full body C",
  focus: "Single-leg work and upper body",
  picks: [
    ["single-leg", 1],
    ["push-h", 1],
    ["pull-h", 1],
    ["ham-curl", 0],
    ["rear-delt", 0],
    ["biceps", 1],
    ["triceps", 1],
    ["core", 0],
  ],
};
const upperA: DayTemplate = {
  name: "Upper body A",
  focus: "Chest and back first",
  picks: [
    ["push-h", 0],
    ["pull-h", 0],
    ["push-v", 0],
    ["pull-v", 0],
    ["chest-iso", 0],
    ["triceps", 0],
    ["biceps", 0],
    ["lateral", 0],
  ],
};
const upperB: DayTemplate = {
  name: "Upper body B",
  focus: "Shoulders and pull-downs first",
  picks: [
    ["pull-v", 1],
    ["push-h", 1],
    ["pull-h", 1],
    ["push-v", 1],
    ["chest-iso", 1],
    ["biceps", 1],
    ["triceps", 1],
    ["rear-delt", 1],
  ],
};
const lowerA: DayTemplate = {
  name: "Lower body A",
  focus: "Squat first",
  picks: [
    ["squat", 0],
    ["hinge", 0],
    ["single-leg", 0],
    ["ham-curl", 0],
    ["calves", 0],
    ["core", 0],
    ["quad-iso", 0],
  ],
};
const lowerB: DayTemplate = {
  name: "Lower body B",
  focus: "Hinge first",
  picks: [
    ["hinge", 1],
    ["squat", 1],
    ["single-leg", 1],
    ["quad-iso", 0],
    ["calves", 1],
    ["core", 1],
    ["ham-curl", 1],
  ],
};
const push = (v: 0 | 1): DayTemplate => ({
  name: v === 0 ? "Push" : "Push (second round)",
  focus: "Chest, shoulders and triceps",
  picks: [
    [v === 0 ? "push-h" : "push-v", v],
    [v === 0 ? "push-v" : "push-h", v],
    ["chest-iso", v],
    ["lateral", v],
    ["triceps", v],
    ["core", v],
  ],
});
const pull = (v: 0 | 1): DayTemplate => ({
  name: v === 0 ? "Pull" : "Pull (second round)",
  focus: "Back and biceps",
  picks: [
    [v === 0 ? "pull-v" : "pull-h", v],
    [v === 0 ? "pull-h" : "pull-v", v],
    ["rear-delt", v],
    ["biceps", v],
    ["core", v === 0 ? 1 : 0],
    ["biceps", v === 0 ? 1 : 0],
  ],
});
const legs = (v: 0 | 1): DayTemplate => ({
  name: v === 0 ? "Legs" : "Legs (second round)",
  focus: "Thighs, glutes and calves",
  picks: [
    [v === 0 ? "squat" : "hinge", v],
    [v === 0 ? "hinge" : "squat", v],
    ["single-leg", v],
    ["ham-curl", v],
    ["calves", v],
    ["quad-iso", v],
  ],
});

const splits: Record<Days, { name: string; why: string; weekdays: string[]; days: DayTemplate[] }> = {
  2: {
    name: "Full body, twice a week",
    why: "Two full-body sessions train every muscle twice a week, which is the frequency the research supports.",
    weekdays: ["Monday", "Thursday"],
    days: [fullA, fullB],
  },
  3: {
    name: "Full body, three times a week",
    why: "Three full-body sessions with a rest day in between. Every muscle gets worked two to three times a week.",
    weekdays: ["Monday", "Wednesday", "Friday"],
    days: [fullA, fullB, fullC],
  },
  4: {
    name: "Upper / lower split",
    why: "Two upper-body and two lower-body days. Each muscle is trained twice a week with more sets per session.",
    weekdays: ["Monday", "Tuesday", "Thursday", "Friday"],
    days: [upperA, lowerA, upperB, lowerB],
  },
  5: {
    name: "Upper / lower plus push, pull, legs",
    why: "Five days lets you spread the work out. Every muscle is still trained twice a week.",
    weekdays: ["Monday", "Tuesday", "Thursday", "Friday", "Saturday"],
    days: [upperA, lowerA, push(0), pull(0), legs(0)],
  },
  6: {
    name: "Push / pull / legs, twice through",
    why: "Six shorter, focused days. Every muscle is trained twice a week with one full rest day.",
    weekdays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    days: [push(0), pull(0), legs(0), push(1), pull(1), legs(1)],
  },
};

/* ------------------------------------------------------------------ */
/* Sets, reps and rest                                                 */
/* ------------------------------------------------------------------ */

const timedExercises = /plank|wall sit/i;

function prescription(
  goal: Goal,
  level: Level,
  equipment: Equipment,
  compound: boolean,
  name: string,
  minutes: number,
): { sets: number; reps: string; rest: string; restMinutes: number } {
  let sets: number;
  if (compound) {
    sets = level === "advanced" ? 4 : 3;
    if (goal === "strength") sets += 1;
    if (goal === "health" && level === "beginner") sets = 2;
  } else {
    sets = level === "beginner" ? 2 : 3;
    if (goal === "strength" || goal === "health") sets = 2;
  }
  // Half-hour sessions: fewer sets per exercise so the session still covers the whole body.
  if (minutes <= 30) sets = Math.min(sets, 3);

  let reps: string;
  let rest: string;
  let restMinutes: number;

  if (goal === "strength") {
    reps = compound ? "3–6" : "8–12";
    rest = compound ? "2–3 min" : "90 sec";
    restMinutes = compound ? 2.5 : 1.5;
  } else if (goal === "muscle") {
    reps = compound ? "6–10" : "10–15";
    rest = compound ? "2 min" : "60–90 sec";
    restMinutes = compound ? 2 : 1.25;
  } else {
    reps = compound ? "8–12" : "12–15";
    rest = compound ? "90 sec" : "60 sec";
    restMinutes = compound ? 1.5 : 1;
  }

  // Without heavy weights, you get close to your limit with more reps instead.
  if (equipment === "bodyweight") {
    reps = compound ? "8–20" : "12–25";
  } else if (equipment === "dumbbells" && goal === "strength" && compound) {
    reps = "5–8";
  }

  if (timedExercises.test(name)) reps = "30–60 sec hold";

  return { sets, reps, rest, restMinutes };
}

const WARM_UP_MINUTES = 5;
const MINUTES_PER_WORK_SET = 0.75;

function exerciseMinutes(sets: number, restMinutes: number): number {
  return sets * (MINUTES_PER_WORK_SET + restMinutes);
}

/** The most sets one exercise gets, priority or not. */
const MAX_SETS = 5;

export function swapKey(dayIndex: number, slot: Slot): string {
  return `${dayIndex}-${slot}`;
}

type Candidate = { exercise: PlannedExercise; restMinutes: number };

function cost(c: Candidate): number {
  return exerciseMinutes(c.exercise.sets, c.restMinutes);
}

/** Every exercise the day's template could hold, in order, before the session length cuts the list. */
function candidates(template: DayTemplate, input: PlanInput, dayIndex: number): Candidate[] {
  const list: Candidate[] = [];
  const swaps = input.swaps ?? [];
  for (const [slot, variant] of template.picks) {
    const key = swapKey(dayIndex, slot);
    const standard = library[input.equipment][slot][variant];
    const other = library[input.equipment][slot][variant === 0 ? 1 : 0];
    const taken = (name: string) => list.some((c) => c.exercise.name === name);
    // A swap only counts when the other exercise is not already in this session.
    const swapped = swaps.includes(key) && other.name !== standard.name && !taken(other.name);
    const option = swapped ? other : standard;
    // Skip an exercise that is already in this session (some home options repeat).
    if (taken(option.name)) continue;
    const compound = compoundSlots.includes(slot);
    const p = prescription(input.goal, input.level, input.equipment, compound, option.name, input.minutes);
    list.push({
      restMinutes: p.restMinutes,
      exercise: {
        key,
        slot,
        name: option.name,
        cue: option.cue,
        sets: p.sets,
        reps: p.reps,
        rest: p.rest,
        compound,
        ...(swapped ? { swapped: true } : {}),
      },
    });
  }
  return list;
}

/** The standard session: the top of the list, as far as the session length reaches. */
function fill(all: Candidate[], input: PlanInput): { chosen: Candidate[]; minutes: number } {
  const chosen: Candidate[] = [];
  let minutes = WARM_UP_MINUTES;
  for (const c of all) {
    // Always keep at least three exercises so a short session is still worth doing.
    if (chosen.length >= 3 && minutes + cost(c) > input.minutes + 2) break;
    minutes += cost(c);
    chosen.push(c);
  }
  return { chosen, minutes };
}

/**
 * The session with a priority muscle. The big lifts of the standard session always stay, so no
 * muscle group loses its main exercise. Then exercises that mainly train the priority muscle
 * get their place and one more set each, and the rest of the session is filled from the top of
 * the list as before. The session never gets longer than the standard one is allowed to be.
 */
function fillWithPriority(
  all: Candidate[],
  standard: Candidate[],
  priority: Muscle,
  limit: number,
): { chosen: Candidate[]; minutes: number } {
  const main = (c: Candidate) => slotMuscles[c.exercise.slot][priority] === 1;
  const picked = new Set<Candidate>();
  let minutes = WARM_UP_MINUTES;

  for (const c of standard) {
    if (c.exercise.compound) {
      minutes += cost(c);
      picked.add(c);
    }
  }
  for (const c of all.filter(main)) {
    const kept = picked.has(c);
    const boosted: Candidate | null =
      c.exercise.sets < MAX_SETS
        ? { ...c, exercise: { ...c.exercise, sets: c.exercise.sets + 1, extraSet: true } }
        : null;
    const already = kept ? cost(c) : 0;
    const choice =
      boosted && minutes - already + cost(boosted) <= limit
        ? boosted
        : kept || minutes + cost(c) <= limit
          ? c
          : null;
    if (!choice) continue;
    minutes += cost(choice) - already;
    picked.delete(c);
    picked.add(choice);
    all = all.map((x) => (x === c ? choice : x));
  }
  for (const c of all) {
    if (picked.has(c)) continue;
    if (picked.size >= 3 && minutes + cost(c) > limit) break;
    minutes += cost(c);
    picked.add(c);
  }
  // The three-exercise minimum can push a short session over. Take added sets back, last one first.
  let chosen = all.filter((c) => picked.has(c));
  for (let i = chosen.length - 1; i >= 0 && minutes > limit; i--) {
    const c = chosen[i];
    if (!c.exercise.extraSet) continue;
    const plain: Candidate = { ...c, exercise: { ...c.exercise, sets: c.exercise.sets - 1 } };
    delete plain.exercise.extraSet;
    minutes -= cost(c) - cost(plain);
    chosen = chosen.map((x) => (x === c ? plain : x));
  }
  // Keep the template's order: big lifts first.
  return { chosen, minutes };
}

function daySets(chosen: Candidate[], muscle: Muscle): number {
  return chosen.reduce((sum, c) => sum + c.exercise.sets * (slotMuscles[c.exercise.slot][muscle] ?? 0), 0);
}

type BuiltDay = { day: PlannedDay; dropped: string[]; added: string[] };

function buildDay(template: DayTemplate, weekday: string, input: PlanInput, dayIndex: number): BuiltDay {
  const all = candidates(template, input, dayIndex);
  const standard = fill(all, input);
  let result = standard;

  if (input.priority) {
    const limit = Math.max(input.minutes + 2, standard.minutes);
    const withPriority = fillWithPriority(all, standard.chosen, input.priority, limit);
    // Only use it when the muscle really ends up with more work that day.
    if (
      withPriority.minutes <= limit &&
      daySets(withPriority.chosen, input.priority) > daySets(standard.chosen, input.priority)
    ) {
      result = withPriority;
    }
  }

  const exercises = result.chosen.map((c) => ({ ...c.exercise }));
  const has = (list: Candidate[], key: string) => list.some((c) => c.exercise.key === key);

  /* The other exercise for the same movement, offered when this session does not already hold it. */
  for (const ex of exercises) {
    const [a, b] = library[input.equipment][ex.slot];
    const alt = ex.name === a.name ? b : a;
    if (alt.name !== ex.name && !exercises.some((e) => e.name === alt.name)) {
      ex.alternative = { name: alt.name, cue: alt.cue };
    }
  }

  return {
    day: {
      name: template.name,
      weekday,
      focus: template.focus,
      exercises,
      estimatedMinutes: Math.round(result.minutes / 5) * 5,
    },
    dropped: standard.chosen.filter((c) => !has(result.chosen, c.exercise.key)).map((c) => c.exercise.name),
    added: result.chosen.filter((c) => !has(standard.chosen, c.exercise.key)).map((c) => c.exercise.name),
  };
}

function weeklyVolume(days: PlannedDay[]): MuscleVolume[] {
  const totals = new Map<Muscle, number>();
  for (const day of days) {
    for (const ex of day.exercises) {
      const muscles = slotMuscles[ex.slot];
      for (const [muscle, weight] of Object.entries(muscles) as [Muscle, number][]) {
        totals.set(muscle, (totals.get(muscle) ?? 0) + ex.sets * weight);
      }
    }
  }
  return muscleOrder.map((muscle) => {
    const sets = Math.round(totals.get(muscle) ?? 0);
    return {
      muscle,
      label: muscleLabel[muscle],
      sets,
      band: sets >= 10 ? "strong" : sets >= 5 ? "solid" : "light",
    };
  });
}

/* ------------------------------------------------------------------ */
/* Body details                                                        */
/* ------------------------------------------------------------------ */

export function bmi(weightKg?: number, heightCm?: number): number | undefined {
  if (!weightKg || !heightCm) return undefined;
  const m = heightCm / 100;
  return weightKg / (m * m);
}

/**
 * Protein targets are set per kilo of bodyweight. For people carrying a lot of
 * extra weight that overshoots, so we use the weight at a BMI of 25 instead.
 */
function proteinReferenceWeight(weightKg: number, heightCm?: number): number {
  const b = bmi(weightKg, heightCm);
  if (b && b > 30 && heightCm) {
    const m = heightCm / 100;
    return 25 * m * m;
  }
  return weightKg;
}

function round5(n: number): number {
  return Math.round(n / 5) * 5;
}

/* ------------------------------------------------------------------ */
/* Evidence                                                            */
/* ------------------------------------------------------------------ */

const evidence: Record<string, EvidenceNote> = {
  volume: {
    title: "Around 10 sets per muscle per week",
    text: "A meta-analysis of 15 studies found that more weekly sets went with more muscle growth. Ten or more sets per muscle looked best, but that step was not statistically clear, so we use 10 as a practical target and not a proven number.",
    href: "/articles/how-many-sets-per-week-to-build-muscle",
  },
  frequency: {
    title: "Train each muscle at least twice a week",
    text: "Pooling 10 studies, training a muscle twice a week built more muscle than once a week when the total work was the same.",
    href: "https://pubmed.ncbi.nlm.nih.gov/27102172/",
    external: true,
  },
  load: {
    title: "Heavy for strength, any weight for size",
    text: "In 21 studies, light and heavy weights built similar muscle when sets were taken close to the limit. Heavy weights built more maximal strength.",
    href: "https://pubmed.ncbi.nlm.nih.gov/28834797/",
    external: true,
  },
  protein: {
    title: "About 1.6 g of protein per kilo",
    text: "Across 49 trials, extra protein added a little muscle and strength on top of training. Muscle gains seemed to level off at around 1.6 g per kg of bodyweight a day, though the exact point is uncertain.",
    href: "/articles/how-much-protein-do-you-really-need",
  },
  sleep: {
    title: "Sleep is part of the plan",
    text: "In a small lab study of 13 young adults, one night without sleep slowed muscle protein building by about 18% the next day.",
    href: "/articles/one-bad-night-slows-muscle-building",
  },
  who: {
    title: "150 minutes of activity and two strength days",
    text: "The World Health Organization advises adults to get 150 to 300 minutes of moderate activity a week, plus muscle strengthening on two or more days.",
    href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7719906/",
    external: true,
  },
  strengthHealth: {
    title: "A little strength work goes a long way",
    text: "Pooling 16 long-term studies, people who did muscle-strengthening exercise had a 10 to 17% lower risk of early death, heart disease and cancer than people who did none. The link was strongest at about 30 to 60 minutes a week. It is a link, not proof of cause.",
    href: "https://pubmed.ncbi.nlm.nih.gov/35228201/",
    external: true,
  },
  steps: {
    title: "More steps, up to a point",
    text: "In 15 studies of about 47,000 adults, the risk of early death fell as daily steps rose, levelling off around 8,000 to 10,000 for under-60s and 6,000 to 8,000 for over-60s.",
    href: "https://pubmed.ncbi.nlm.nih.gov/35247352/",
    external: true,
  },
};

/* ------------------------------------------------------------------ */
/* The plan                                                            */
/* ------------------------------------------------------------------ */

export function buildPlan(input: PlanInput): Plan {
  const split = splits[input.days];
  const built = split.days.map((t, i) => buildDay(t, split.weekdays[i], input, i));
  const days = built.map((b) => b.day);
  const volume = weeklyVolume(days);

  let priority: PriorityNote | undefined;
  if (input.priority) {
    const muscle = input.priority;
    const plain = weeklyVolume(
      split.days.map((t, i) => buildDay(t, split.weekdays[i], { ...input, priority: undefined }, i).day),
    );
    const sets = volume.find((v) => v.muscle === muscle)?.sets ?? 0;
    const before = plain.find((v) => v.muscle === muscle)?.sets ?? 0;
    priority = {
      muscle,
      label: muscleLabel[muscle],
      sets,
      extraSets: sets - before,
      dropped: [...new Set(built.flatMap((b) => b.dropped))],
      added: [...new Set(built.flatMap((b) => b.added))],
    };
  }
  const { goal, level, equipment } = input;
  const b = bmi(input.weightKg, input.heightCm);

  /* Effort */
  const effort =
    goal === "strength"
      ? "Finish each set knowing you could have done one or two more good reps. On your first exercise of the day, add an easier warm-up set or two before the working sets."
      : equipment === "bodyweight"
        ? "Without heavy weights, effort is what counts. Take each set until you could only do one to three more reps with good form, however many reps that takes."
        : "Pick a weight that lets you land inside the rep range while stopping one to three reps before you would fail. If you could have done five more, it was too light.";

  /* Progression */
  const progression: string[] = [];
  if (equipment === "bodyweight") {
    progression.push(
      "Add a rep or two each week. When you reach the top of the range on every set, make the exercise harder: slow the lowering to three seconds, pause at the bottom, raise your feet, switch to one leg or add books to a backpack.",
    );
  } else {
    progression.push(
      "Use the same weight until you hit the top of the rep range on every set. Next session, add the smallest weight you can and start again from the bottom of the range.",
    );
  }
  progression.push("Write down what you lifted. Beating last week by one rep is real progress.");
  if (level === "beginner") {
    progression.push(
      "For the first two weeks, go lighter than you think you need and focus on learning the movements. Soreness fades after the first couple of weeks.",
    );
  } else if (level === "advanced") {
    progression.push(
      "If you feel run down or your lifts stall for two weeks in a row, take an easier week: same exercises, about half the sets.",
    );
  }

  /* Nutrition */
  const nutrition: string[] = [];
  if (input.weightKg) {
    const ref = proteinReferenceWeight(input.weightKg, input.heightCm);
    const adjusted = ref !== input.weightKg;
    if (goal === "health") {
      nutrition.push(
        `Aim for roughly ${round5(ref * 1.2)} to ${round5(ref * 1.6)} g of protein a day${adjusted ? " (worked out from a healthy weight for your height, not your current weight)" : ""}. That is 1.2 to 1.6 g per kilo, spread over your meals.`,
      );
    } else {
      nutrition.push(
        `Aim for about ${round5(ref * 1.6)} g of protein a day${adjusted ? " (worked out from a healthy weight for your height, not your current weight)" : ""}. That is 1.6 g per kilo, around where muscle gains seemed to level off in the research.`,
      );
    }
  } else {
    nutrition.push(
      goal === "health"
        ? "Aim for 1.2 to 1.6 g of protein per kilo of bodyweight a day, spread over your meals."
        : "Aim for about 1.6 g of protein per kilo of bodyweight a day. That is around where muscle gains seemed to level off in the research.",
    );
  }
  if (goal === "muscle") {
    nutrition.push(
      "Eat enough to hold your weight steady or gain slowly. Trying to build muscle while eating much less than you burn is an uphill fight.",
    );
  } else if (goal === "fat-loss") {
    nutrition.push(
      "Eat a little less than you burn. A slow pace, around half a kilo a week, makes it easier to keep your muscle. Keep lifting as heavy as before: that tells your body the muscle is still needed.",
    );
  } else if (goal === "strength") {
    nutrition.push("Eat enough to recover. Heavy lifting on very little food rarely goes well.");
  } else {
    nutrition.push(
      "Fill most of your plate with vegetables, fruit, whole grains, beans, fish and olive oil. A large trial found fewer heart attacks and strokes with a diet like this.",
    );
  }

  /* Movement outside the gym */
  const movement: string[] = [];
  const over60 = input.age !== undefined && input.age >= 60;
  movement.push(
    over60
      ? "Walk 6,000 to 8,000 steps a day if you can. In over-60s, that is where the benefit levels off."
      : "Walk 8,000 to 10,000 steps a day if you can. Fewer still helps: every extra thousand counts.",
  );
  if (goal === "fat-loss") {
    movement.push(
      "Steps are your easiest tool for burning more. Add a brisk 20 to 30 minute walk on rest days before you add hard cardio.",
    );
  } else if (goal === "health") {
    movement.push(
      "Together with walking, aim for 150 minutes a week of activity that makes you breathe a bit harder: brisk walking, cycling, swimming. Or 75 minutes of something vigorous like running.",
    );
  } else {
    movement.push(
      "Two or three sessions of 20 to 30 minutes of easy cardio a week keeps your heart healthy without getting in the way of lifting.",
    );
  }
  if (input.age !== undefined && input.age >= 65) {
    movement.push(
      "From 65, the WHO also recommends balance practice three days a week, such as standing on one leg or tai chi, to help prevent falls.",
    );
  }

  /* Recovery */
  const recovery: string[] = [
    "Give yourself time for a full night's sleep. Muscle is built while you rest, not while you train.",
    days.length >= 5
      ? "Keep at least one full rest day a week."
      : "Leave a day between sessions that train the same muscles.",
  ];

  /* Personal notes and safety */
  const notes: string[] = [];
  if (input.age !== undefined && input.age < 18) {
    notes.push(
      "You're under 18. Strength training is safe and good for teenagers when it's supervised, so ask a coach, PE teacher or parent to check your form, and skip very heavy low-rep lifting for now.",
    );
  }
  if (level === "beginner" && input.days >= 5) {
    notes.push(
      `You picked ${input.days} days as a beginner. That works, but three days a week gives beginners nearly the same results, so don't worry if you miss a session.`,
    );
  }
  if (goal === "strength" && equipment === "bodyweight") {
    notes.push(
      "Building maximal strength needs heavy loads, which is hard without equipment. This plan will still make you stronger, but adjustable dumbbells or a gym will take you further.",
    );
  }
  if (goal === "muscle" && level !== "beginner" && volume.filter((v) => v.band === "light" && v.muscle !== "core" && v.muscle !== "calves").length > 0) {
    notes.push(
      "Some muscles get fewer than five sets a week in this plan because of the time you have. Longer sessions or an extra day would cover them better.",
    );
  }
  if (b !== undefined && b < 18.5 && goal === "fat-loss") {
    notes.push(
      "Your height and weight put you in the underweight range, so losing weight is not recommended. Consider the build muscle or stay healthy plan instead, and talk to a doctor if you're unsure.",
    );
  }
  if (b !== undefined && b >= 35) {
    notes.push(
      "If you've been inactive for a while, start with the lower end of every range and check in with your doctor first. Low-impact options like the leg press, cycling and walking are kind to the joints.",
    );
  }
  notes.push(
    "If you are pregnant, have a heart condition, an injury or any medical condition, check with a doctor or physiotherapist before starting. Stop if something hurts in a sharp or unusual way.",
  );

  /* Evidence list, most relevant first */
  const ev: EvidenceNote[] =
    goal === "health"
      ? [evidence.who, evidence.strengthHealth, evidence.steps, evidence.frequency, evidence.sleep]
      : goal === "strength"
        ? [evidence.load, evidence.frequency, evidence.volume, evidence.protein, evidence.sleep]
        : goal === "fat-loss"
          ? [evidence.protein, evidence.frequency, evidence.volume, evidence.steps, evidence.sleep]
          : [evidence.volume, evidence.frequency, evidence.load, evidence.protein, evidence.sleep];

  const title = `${goalLabel[goal]}: ${input.days} days a week`;
  const summary = `${split.why} Sessions take about ${input.minutes} minutes${equipment === "gym" ? " in a gym" : equipment === "dumbbells" ? " with dumbbells at home" : " with no equipment"}.`;

  return {
    input,
    title,
    splitName: split.name,
    summary,
    days,
    volume,
    ...(priority ? { priority } : {}),
    effort,
    progression,
    nutrition,
    movement,
    recovery,
    notes,
    evidence: ev,
  };
}

/* ------------------------------------------------------------------ */
/* Ready-made plans                                                    */
/* ------------------------------------------------------------------ */

export type Preset = {
  slug: string;
  name: string;
  icon: GlyphName;
  blurb: string;
  forWho: string;
  input: PlanInput;
};

export const presets: Preset[] = [
  {
    slug: "three-day-muscle-builder",
    name: "The three-day muscle builder",
    icon: "biceps",
    blurb: "Full body, three times a week. The best results for the least fuss.",
    forWho: "Beginners and anyone coming back after a break.",
    input: { goal: "muscle", level: "beginner", days: 3, minutes: 60, equipment: "gym" },
  },
  {
    slug: "four-day-upper-lower",
    name: "The four-day upper / lower",
    icon: "dumbbell",
    blurb: "Two upper days, two lower days, and ten or more sets a week for every major muscle.",
    forWho: "People with a year or more of steady training.",
    input: { goal: "muscle", level: "intermediate", days: 4, minutes: 60, equipment: "gym" },
  },
  {
    slug: "strength-in-three-days",
    name: "Strength in three days",
    icon: "weight",
    blurb: "Heavy basics, low reps and long rests to move more weight.",
    forWho: "Lifters who know the main lifts and want bigger numbers.",
    input: { goal: "strength", level: "intermediate", days: 3, minutes: 60, equipment: "gym" },
  },
  {
    slug: "keep-muscle-lose-fat",
    name: "Lose fat, keep your muscle",
    icon: "flame",
    blurb: "Three lifting days plus daily steps, built to protect muscle while the scale drops.",
    forWho: "Anyone eating in a calorie deficit.",
    input: { goal: "fat-loss", level: "beginner", days: 3, minutes: 45, equipment: "gym" },
  },
  {
    slug: "dumbbells-at-home",
    name: "Dumbbells at home",
    icon: "house",
    blurb: "Three full-body sessions with a pair of dumbbells and a chair.",
    forWho: "People who would rather not go to a gym.",
    input: { goal: "muscle", level: "beginner", days: 3, minutes: 45, equipment: "dumbbells" },
  },
  {
    slug: "busy-week-minimum",
    name: "The busy-week minimum",
    icon: "timer",
    blurb: "Two 30-minute sessions with no equipment. Enough to meet the health guidelines.",
    forWho: "Busy people who want to stay healthy with the least time.",
    input: { goal: "health", level: "beginner", days: 2, minutes: 30, equipment: "bodyweight" },
  },
];

export function getPreset(slug: string): Preset | undefined {
  return presets.find((p) => p.slug === slug);
}

/* ------------------------------------------------------------------ */
/* Reading and writing a plan to a web address, so plans can be shared */
/* ------------------------------------------------------------------ */

const goals: Goal[] = ["muscle", "strength", "fat-loss", "health"];
const levels: Level[] = ["beginner", "intermediate", "advanced"];
const equipments: Equipment[] = ["gym", "dumbbells", "bodyweight"];
const dayOptions: Days[] = [2, 3, 4, 5, 6];
const minuteOptions: Minutes[] = [30, 45, 60, 75];

export const options = { goals, levels, equipments, dayOptions, minuteOptions, muscles: muscleOrder };

export function isMuscle(value: unknown): value is Muscle {
  return muscleOrder.includes(value as Muscle);
}

/** Keeps only swap keys of the right shape, so a damaged saved plan cannot break the page. */
export function cleanSwaps(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const keys = value.filter((v): v is string => typeof v === "string" && /^[0-5]-[a-z-]{3,12}$/.test(v));
  return [...new Set(keys)].slice(0, 60);
}

/** Adds the key to the list, or takes it out when it is already there. */
export function toggleSwap(swaps: string[], key: string): string[] {
  return swaps.includes(key) ? swaps.filter((k) => k !== key) : [...swaps, key];
}

/** Checks that the five required answers are ones the planner knows. */
export function isValidInput(i: {
  goal?: unknown;
  level?: unknown;
  equipment?: unknown;
  days?: unknown;
  minutes?: unknown;
}): boolean {
  return (
    goals.includes(i.goal as Goal) &&
    levels.includes(i.level as Level) &&
    equipments.includes(i.equipment as Equipment) &&
    dayOptions.includes(i.days as Days) &&
    minuteOptions.includes(i.minutes as Minutes)
  );
}
