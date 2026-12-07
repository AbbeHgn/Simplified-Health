import type { Equipment, Muscle, Slot } from "./types";

export type ExerciseOption = { name: string; cue: string };

/** Which muscles a movement trains. 1 = main muscle, 0.5 = helper muscle. */
export const slotMuscles: Record<Slot, Partial<Record<Muscle, number>>> = {
  squat: { quads: 1, glutes: 0.5 },
  hinge: { hamstrings: 1, glutes: 1 },
  "single-leg": { quads: 1, glutes: 1 },
  "push-h": { chest: 1, triceps: 0.5, shoulders: 0.5 },
  "push-v": { shoulders: 1, triceps: 0.5 },
  "pull-h": { back: 1, biceps: 0.5 },
  "pull-v": { back: 1, biceps: 0.5 },
  "chest-iso": { chest: 1 },
  lateral: { shoulders: 1 },
  "rear-delt": { shoulders: 1, back: 0.5 },
  biceps: { biceps: 1 },
  triceps: { triceps: 1 },
  calves: { calves: 1 },
  core: { core: 1 },
  "ham-curl": { hamstrings: 1 },
  "quad-iso": { quads: 1 },
};

export const compoundSlots: Slot[] = ["squat", "hinge", "single-leg", "push-h", "push-v", "pull-h", "pull-v"];

export const slotLabel: Record<Slot, string> = {
  squat: "Squat pattern",
  hinge: "Hip hinge",
  "single-leg": "Single-leg",
  "push-h": "Horizontal push",
  "push-v": "Overhead push",
  "pull-h": "Row",
  "pull-v": "Vertical pull",
  "chest-iso": "Chest",
  lateral: "Side shoulders",
  "rear-delt": "Rear shoulders",
  biceps: "Biceps",
  triceps: "Triceps",
  calves: "Calves",
  core: "Core",
  "ham-curl": "Hamstrings",
  "quad-iso": "Quads",
};

/** Two options per movement, so repeat days in a week use a different exercise. */
export const library: Record<Equipment, Record<Slot, [ExerciseOption, ExerciseOption]>> = {
  gym: {
    squat: [
      { name: "Barbell back squat", cue: "Sit down between your hips, chest up, knees tracking over toes." },
      { name: "Leg press", cue: "Lower until your knees are near 90°, push through the whole foot." },
    ],
    hinge: [
      { name: "Romanian deadlift", cue: "Push your hips back with a flat back until you feel your hamstrings stretch." },
      { name: "Barbell hip thrust", cue: "Shoulders on a bench, drive hips up and squeeze at the top." },
    ],
    "single-leg": [
      { name: "Bulgarian split squat", cue: "Back foot on a bench, drop straight down, front knee over the foot." },
      { name: "Walking lunge", cue: "Long steps, back knee close to the floor, stay tall." },
    ],
    "push-h": [
      { name: "Bench press", cue: "Shoulder blades pinched, lower to mid-chest, press up and slightly back." },
      { name: "Incline dumbbell press", cue: "Bench at about 30°, lower the dumbbells beside your upper chest." },
    ],
    "push-v": [
      { name: "Overhead press", cue: "Squeeze glutes, press the bar straight up, finish with arms by your ears." },
      { name: "Seated dumbbell shoulder press", cue: "Back supported, press up without flaring your ribs." },
    ],
    "pull-h": [
      { name: "Seated cable row", cue: "Pull the handle to your belly, lead with the elbows, don't lean back." },
      { name: "Chest-supported row", cue: "Chest on the pad, pull elbows back and squeeze your shoulder blades." },
    ],
    "pull-v": [
      { name: "Lat pulldown", cue: "Pull the bar to your upper chest, elbows down toward your back pockets." },
      { name: "Pull-up (assisted if needed)", cue: "Start from a full hang, pull your chest toward the bar." },
    ],
    "chest-iso": [
      { name: "Cable fly", cue: "Slight bend in the elbows, hug a big tree, feel the stretch on the way back." },
      { name: "Pec deck", cue: "Bring the handles together in a wide arc, pause, return slowly." },
    ],
    lateral: [
      { name: "Dumbbell lateral raise", cue: "Raise to shoulder height, lead with the elbows, lower slowly." },
      { name: "Cable lateral raise", cue: "Cable behind your back, raise out to the side to shoulder height." },
    ],
    "rear-delt": [
      { name: "Face pull", cue: "Rope to forehead height, pull apart, elbows high." },
      { name: "Reverse pec deck", cue: "Arms nearly straight, sweep back until level with your shoulders." },
    ],
    biceps: [
      { name: "Dumbbell curl", cue: "Elbows still at your sides, curl up, lower for a slow count of two." },
      { name: "Cable curl", cue: "Keep tension the whole way, no swinging." },
    ],
    triceps: [
      { name: "Cable triceps pushdown", cue: "Elbows pinned, push down until your arms are straight." },
      { name: "Overhead cable triceps extension", cue: "Elbows by your ears, stretch deep, then straighten." },
    ],
    calves: [
      { name: "Standing calf raise", cue: "Full stretch at the bottom, pause, rise onto your toes." },
      { name: "Seated calf raise", cue: "Slow, full range. Pause at the bottom of each rep." },
    ],
    core: [
      { name: "Plank", cue: "Straight line from head to heels, squeeze glutes, breathe." },
      { name: "Hanging knee raise", cue: "Curl your knees to your chest without swinging." },
    ],
    "ham-curl": [
      { name: "Lying leg curl", cue: "Hips down on the pad, curl all the way, lower slowly." },
      { name: "Seated leg curl", cue: "Sit tall, curl under you, control the way back." },
    ],
    "quad-iso": [
      { name: "Leg extension", cue: "Straighten fully, pause for a second, lower under control." },
      { name: "Leg extension", cue: "Straighten fully, pause for a second, lower under control." },
    ],
  },
  dumbbells: {
    squat: [
      { name: "Goblet squat", cue: "Hold one dumbbell at your chest, sit down between your hips." },
      { name: "Dumbbell front squat", cue: "Dumbbells on your shoulders, elbows up, squat deep." },
    ],
    hinge: [
      { name: "Dumbbell Romanian deadlift", cue: "Push hips back, dumbbells slide down your thighs, flat back." },
      { name: "Dumbbell hip thrust", cue: "Shoulders on a sofa or bench, dumbbell on your hips, drive up." },
    ],
    "single-leg": [
      { name: "Bulgarian split squat", cue: "Back foot on a chair, drop straight down, front knee over the foot." },
      { name: "Reverse lunge", cue: "Step back, lower the back knee close to the floor, push through the front foot." },
    ],
    "push-h": [
      { name: "Dumbbell bench or floor press", cue: "Lower until your upper arms touch the floor or go just below the bench." },
      { name: "Push-up (feet raised when easy)", cue: "Body in a straight line, chest to the floor, push away." },
    ],
    "push-v": [
      { name: "Dumbbell shoulder press", cue: "Press overhead without leaning back, finish with arms by your ears." },
      { name: "Arnold press", cue: "Start palms facing you, rotate out as you press up." },
    ],
    "pull-h": [
      { name: "One-arm dumbbell row", cue: "Hand on a chair, pull the dumbbell to your hip, squeeze, lower slowly." },
      { name: "Bent-over dumbbell row", cue: "Hinge forward with a flat back, row both dumbbells to your ribs." },
    ],
    "pull-v": [
      { name: "Dumbbell pullover", cue: "Lie on a bench or the floor, lower the dumbbell behind your head with almost straight arms." },
      { name: "Pull-up or chin-up (if you have a bar), otherwise one-arm row", cue: "Full hang to chin over the bar." },
    ],
    "chest-iso": [
      { name: "Dumbbell fly", cue: "Slight elbow bend, open wide until you feel a stretch, hug back up." },
      { name: "Dumbbell fly", cue: "Slight elbow bend, open wide until you feel a stretch, hug back up." },
    ],
    lateral: [
      { name: "Dumbbell lateral raise", cue: "Raise to shoulder height, lead with the elbows, lower slowly." },
      { name: "Leaning lateral raise", cue: "Hold a door frame, lean away, raise the outside arm." },
    ],
    "rear-delt": [
      { name: "Bent-over reverse fly", cue: "Hinge forward, raise the dumbbells out to the sides, thumbs forward." },
      { name: "Bent-over reverse fly", cue: "Hinge forward, raise the dumbbells out to the sides, thumbs forward." },
    ],
    biceps: [
      { name: "Dumbbell curl", cue: "Elbows still at your sides, curl up, lower for a slow count of two." },
      { name: "Hammer curl", cue: "Palms facing each other, curl without swinging." },
    ],
    triceps: [
      { name: "Overhead dumbbell triceps extension", cue: "Elbows by your ears, lower behind your head, straighten." },
      { name: "Close-grip push-up", cue: "Hands under shoulders, elbows brushing your ribs." },
    ],
    calves: [
      { name: "Single-leg calf raise", cue: "On a step, dumbbell in one hand, full stretch then up on your toes." },
      { name: "Single-leg calf raise", cue: "On a step, dumbbell in one hand, full stretch then up on your toes." },
    ],
    core: [
      { name: "Plank", cue: "Straight line from head to heels, squeeze glutes, breathe." },
      { name: "Dead bug", cue: "Lower back pressed to the floor, extend opposite arm and leg slowly." },
    ],
    "ham-curl": [
      { name: "Single-leg glute bridge", cue: "One foot on the floor, drive hips up, squeeze, lower slowly." },
      { name: "Sliding leg curl", cue: "Heels on a towel on a smooth floor, hips up, slide heels in and out." },
    ],
    "quad-iso": [
      { name: "Heel-raised goblet squat", cue: "Heels on a book, stay upright, knees travel forward." },
      { name: "Heel-raised goblet squat", cue: "Heels on a book, stay upright, knees travel forward." },
    ],
  },
  bodyweight: {
    squat: [
      { name: "Slow bodyweight squat", cue: "Three seconds down, short pause at the bottom, stand up." },
      { name: "Split squat", cue: "One foot forward, one back, drop straight down and up." },
    ],
    hinge: [
      { name: "Glute bridge (single-leg when easy)", cue: "Drive hips up, squeeze for a second, lower slowly." },
      { name: "Single-leg Romanian deadlift", cue: "Stand on one leg, hinge forward with a flat back, reach to the floor." },
    ],
    "single-leg": [
      { name: "Reverse lunge", cue: "Step back, lower the back knee close to the floor, push through the front foot." },
      { name: "Step-up on a chair or stair", cue: "Push through the top foot, don't bounce off the floor." },
    ],
    "push-h": [
      { name: "Push-up (hands raised if needed)", cue: "Body in a straight line, chest to the floor, push away." },
      { name: "Feet-raised push-up", cue: "Feet on a chair makes it harder. Keep your hips level." },
    ],
    "push-v": [
      { name: "Pike push-up", cue: "Hips high, lower the top of your head toward the floor, press up." },
      { name: "Pike push-up", cue: "Hips high, lower the top of your head toward the floor, press up." },
    ],
    "pull-h": [
      { name: "Inverted row under a sturdy table", cue: "Body straight, pull your chest to the table edge. Test the table first." },
      { name: "Backpack row", cue: "Fill a backpack with books, hinge forward, row it to your ribs." },
    ],
    "pull-v": [
      { name: "Pull-up or chin-up (if you have a bar), otherwise backpack row", cue: "Full hang to chin over the bar." },
      { name: "Pull-up or chin-up (if you have a bar), otherwise backpack row", cue: "Full hang to chin over the bar." },
    ],
    "chest-iso": [
      { name: "Wide push-up", cue: "Hands wider than shoulders, slow on the way down." },
      { name: "Wide push-up", cue: "Hands wider than shoulders, slow on the way down." },
    ],
    lateral: [
      { name: "Lateral raise with water bottles", cue: "Raise to shoulder height, lower for a slow count of three." },
      { name: "Lateral raise with water bottles", cue: "Raise to shoulder height, lower for a slow count of three." },
    ],
    "rear-delt": [
      { name: "Prone Y-raise", cue: "Lie face down, lift your arms in a Y shape, thumbs up, pause." },
      { name: "Prone Y-raise", cue: "Lie face down, lift your arms in a Y shape, thumbs up, pause." },
    ],
    biceps: [
      { name: "Backpack curl", cue: "Hold a loaded backpack by the top handle, curl without swinging." },
      { name: "Backpack curl", cue: "Hold a loaded backpack by the top handle, curl without swinging." },
    ],
    triceps: [
      { name: "Close-grip push-up", cue: "Hands under shoulders, elbows brushing your ribs." },
      { name: "Chair dip", cue: "Hands on a sturdy chair, lower until elbows reach about 90°, press up." },
    ],
    calves: [
      { name: "Single-leg calf raise on a step", cue: "Full stretch at the bottom, pause, rise onto your toes." },
      { name: "Single-leg calf raise on a step", cue: "Full stretch at the bottom, pause, rise onto your toes." },
    ],
    core: [
      { name: "Plank", cue: "Straight line from head to heels, squeeze glutes, breathe." },
      { name: "Dead bug", cue: "Lower back pressed to the floor, extend opposite arm and leg slowly." },
    ],
    "ham-curl": [
      { name: "Sliding leg curl", cue: "Heels on a towel on a smooth floor, hips up, slide heels in and out." },
      { name: "Sliding leg curl", cue: "Heels on a towel on a smooth floor, hips up, slide heels in and out." },
    ],
    "quad-iso": [
      { name: "Wall sit", cue: "Back flat on the wall, thighs level with the floor, hold." },
      { name: "Wall sit", cue: "Back flat on the wall, thighs level with the floor, hold." },
    ],
  },
};
