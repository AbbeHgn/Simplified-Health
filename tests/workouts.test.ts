import assert from "node:assert/strict";
import { test } from "node:test";
import { library, slotMuscles } from "../src/lib/workouts/exercises";
import { planFileName, planToText, priorityText } from "../src/lib/workouts/export";
import { buildPlan, cleanSwaps, isMuscle, options, presets, toggleSwap } from "../src/lib/workouts/plan";
import type { PlanInput } from "../src/lib/workouts/types";

function everyInput(): PlanInput[] {
  const all: PlanInput[] = [];
  for (const goal of options.goals)
    for (const level of options.levels)
      for (const days of options.dayOptions)
        for (const minutes of options.minuteOptions)
          for (const equipment of options.equipments) all.push({ goal, level, days, minutes, equipment });
  return all;
}

const setsFor = (input: PlanInput, muscle: string) =>
  buildPlan(input).volume.find((v) => v.muscle === muscle)!.sets;

test("every plan: unique exercises per day, at least three of them, sets between 2 and 5", () => {
  for (const input of everyInput()) {
    const plan = buildPlan(input);
    assert.equal(plan.days.length, input.days);
    assert.equal(plan.priority, undefined);
    for (const day of plan.days) {
      const names = day.exercises.map((e) => e.name);
      assert.equal(new Set(names).size, names.length, `repeat in ${JSON.stringify(input)}`);
      assert.ok(names.length >= 3);
      for (const ex of day.exercises) {
        assert.ok(ex.sets >= 2 && ex.sets <= 5, `${ex.name}: ${ex.sets} sets`);
        assert.equal(ex.extraSet, undefined);
        assert.equal(ex.swapped, undefined);
      }
    }
  }
});

test("an alternative is a different exercise for the same movement and is not already in that session", () => {
  for (const input of everyInput()) {
    for (const day of buildPlan(input).days) {
      const names = day.exercises.map((e) => e.name);
      for (const ex of day.exercises) {
        if (!ex.alternative) continue;
        assert.notEqual(ex.alternative.name, ex.name);
        assert.ok(!names.includes(ex.alternative.name));
        assert.ok(library[input.equipment][ex.slot].some((o) => o.name === ex.alternative!.name));
      }
    }
  }
});

test("swapping puts the alternative in the same place and changes nothing else", () => {
  for (const input of everyInput()) {
    const plain = buildPlan(input);
    for (const day of plain.days) {
      for (const ex of day.exercises) {
        if (!ex.alternative) continue;
        const swapped = buildPlan({ ...input, swaps: [ex.key] });
        for (const [d, otherDay] of swapped.days.entries()) {
          const before = plain.days[d].exercises;
          assert.equal(otherDay.exercises.length, before.length);
          for (const [i, after] of otherDay.exercises.entries()) {
            if (after.key === ex.key) {
              assert.equal(after.name, ex.alternative.name);
              assert.equal(after.swapped, true);
              assert.equal(after.alternative?.name, ex.name, "swapping back must be offered");
              assert.equal(after.sets, ex.sets);
            } else {
              assert.equal(after.name, before[i].name);
              assert.equal(after.sets, before[i].sets);
            }
          }
          assert.equal(new Set(otherDay.exercises.map((e) => e.name)).size, otherDay.exercises.length);
        }
        // Weekly sets per muscle do not move, because the alternative trains the same movement.
        assert.deepEqual(swapped.volume, plain.volume);
      }
    }
  }
});

test("a swap key that matches nothing leaves the plan as it was", () => {
  const input: PlanInput = { goal: "muscle", level: "beginner", days: 3, minutes: 45, equipment: "gym" };
  const plain = buildPlan(input);
  const odd = buildPlan({ ...input, swaps: ["5-squat", "0-nothing", "9-core"] });
  assert.deepEqual(odd.days, plain.days);
});

test("a priority muscle never gets fewer sets, never makes a session longer, and keeps three exercises", () => {
  let helped = 0;
  let cases = 0;
  for (const input of everyInput()) {
    const plain = buildPlan(input);
    for (const muscle of options.muscles) {
      cases += 1;
      const plan = buildPlan({ ...input, priority: muscle });
      const note = plan.priority!;
      const before = plain.volume.find((v) => v.muscle === muscle)!.sets;
      assert.equal(note.muscle, muscle);
      assert.equal(note.sets, setsFor({ ...input, priority: muscle }, muscle));
      assert.equal(note.extraSets, note.sets - before);
      assert.ok(note.extraSets >= 0, `${muscle} lost sets in ${JSON.stringify(input)}`);
      if (note.extraSets > 0) helped += 1;
      const dropped = new Set<string>();
      const added = new Set<string>();
      for (const [d, day] of plan.days.entries()) {
        const base = plain.days[d];
        assert.ok(
          day.estimatedMinutes <= Math.max(base.estimatedMinutes, input.minutes),
          `${day.estimatedMinutes} min for a ${input.minutes} min session`,
        );
        assert.ok(day.exercises.length >= 3);
        assert.equal(new Set(day.exercises.map((e) => e.name)).size, day.exercises.length);
        for (const ex of day.exercises) {
          assert.ok(ex.sets <= 5);
          const same = base.exercises.find((b) => b.key === ex.key);
          if (!same) added.add(ex.name);
          if (ex.extraSet) {
            assert.equal(slotMuscles[ex.slot][muscle], 1, "extra sets only on exercises that mainly train it");
            if (same) assert.equal(ex.sets, same.sets + 1);
          } else if (same) {
            assert.equal(ex.sets, same.sets);
          }
        }
        for (const b of base.exercises) {
          if (day.exercises.some((e) => e.key === b.key)) continue;
          dropped.add(b.name);
          assert.equal(b.compound, false, `a big lift (${b.name}) was dropped for a priority`);
        }
      }
      assert.deepEqual(new Set(note.dropped), dropped);
      assert.deepEqual(new Set(note.added), added);
    }
  }
  // The option has to do something in most cases, or it should not be offered.
  assert.ok(helped / cases > 0.75, `priority added sets in only ${helped} of ${cases} cases`);
});

test("the priority sentence matches the numbers in the plan", () => {
  const input: PlanInput = { goal: "muscle", level: "intermediate", days: 4, minutes: 60, equipment: "gym", priority: "back" };
  const plan = buildPlan(input);
  const text = priorityText(plan);
  assert.match(text, /^Priority: back\./);
  assert.ok(plan.priority!.extraSets > 0);
  assert.ok(text.includes(`${plan.priority!.extraSets} more`));
  assert.ok(text.includes(`${plan.priority!.sets} in total`));
  for (const name of [...plan.priority!.dropped, ...plan.priority!.added]) assert.ok(text.includes(name));
  assert.equal(priorityText(buildPlan({ ...input, priority: undefined })), "");
});

test("the text version holds every exercise with its sets, reps and rest, and the safety line", () => {
  for (const preset of presets) {
    const plan = buildPlan(preset.input);
    const text = planToText(plan, "https://example.org");
    assert.ok(text.startsWith(plan.title));
    for (const day of plan.days) {
      assert.ok(text.includes(day.name.toUpperCase()));
      for (const ex of day.exercises) {
        assert.ok(text.includes(`${ex.name}: ${ex.sets} x ${ex.reps}, rest ${ex.rest}`));
        if (ex.alternative) assert.ok(text.includes(`Alternative: ${ex.alternative.name}`));
      }
    }
    for (const line of [...plan.progression, ...plan.nutrition, ...plan.movement, ...plan.recovery, ...plan.notes]) {
      assert.ok(text.includes(line));
    }
    assert.match(text, /not medical advice/);
    assert.match(text, /https:\/\/example\.org\/workouts\/plan-finder/);
    assert.doesNotMatch(text, /undefined|\[object/);
    assert.match(planFileName(plan), /^[a-z0-9-]+\.txt$/);
  }
});

test("saved swaps are cleaned and toggled safely", () => {
  assert.deepEqual(cleanSwaps(["0-squat", "0-squat", 7, "<script>", "9-squat", "2-pull-h"]), ["0-squat", "2-pull-h"]);
  assert.deepEqual(cleanSwaps("0-squat"), []);
  assert.deepEqual(cleanSwaps(undefined), []);
  assert.deepEqual(toggleSwap([], "0-squat"), ["0-squat"]);
  assert.deepEqual(toggleSwap(["0-squat", "1-core"], "0-squat"), ["1-core"]);
  assert.ok(isMuscle("back"));
  assert.ok(!isMuscle("none"));
  assert.ok(!isMuscle(undefined));
});
