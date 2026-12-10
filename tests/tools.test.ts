/**
 * The calculators' arithmetic, checked against sums worked by hand from the
 * published equations, and the rules that keep them safe: adult-only limits,
 * ranges instead of false precision, and a source for every tool.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  activityLevels,
  cmFromFeetInches,
  energyNeeds,
  heartRateZones,
  kgFromLb,
  lbFromKg,
  limits,
  oneRepMax,
  outOfRange,
  percentTable,
  predictedMaxHeartRate,
  proteinNeeds,
  proteinSituations,
  restingEnergy,
  roundTo,
} from "../src/lib/tools/calculations";
import { referencesFor, toolReferences, tools } from "../src/lib/tools/references";

const close = (actual: number, expected: number, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not ${expected}`);

test("units convert both ways", () => {
  close(kgFromLb(220.46226218), 100, 1e-6);
  close(lbFromKg(kgFromLb(154)), 154, 1e-9);
  close(cmFromFeetInches(5, 11), 180.34);
  close(cmFromFeetInches(6, 0), 182.88);
  assert.equal(roundTo(1783, 10), 1780);
  assert.equal(roundTo(2492, 50), 2500);
});

test("resting energy follows the Mifflin-St Jeor equation", () => {
  // 10 x 80 + 6.25 x 180 - 5 x 30 + 5
  assert.equal(restingEnergy({ sex: "male", weightKg: 80, heightCm: 180, age: 30 }), 1780);
  // 10 x 60 + 6.25 x 165 - 5 x 40 - 161
  assert.equal(restingEnergy({ sex: "female", weightKg: 60, heightCm: 165, age: 40 }), 1270.25);
  // The two versions differ by exactly 166 kcal for the same body.
  assert.equal(
    restingEnergy({ sex: "male", weightKg: 70, heightCm: 170, age: 50 }) - restingEnergy({ sex: "female", weightKg: 70, heightCm: 170, age: 50 }),
    166,
  );
});

test("daily energy is a range from the published activity levels, never one number", () => {
  const result = energyNeeds({ sex: "male", weightKg: 80, heightCm: 180, age: 30, activity: "light" });
  assert.deepEqual(result, { resting: 1780, dailyLow: 2500, dailyHigh: 3000 });
  for (const level of activityLevels) {
    const r = energyNeeds({ sex: "female", weightKg: 60, heightCm: 165, age: 40, activity: level.id });
    assert.ok(r.dailyLow < r.dailyHigh, `${level.id} is a range`);
    assert.ok(r.dailyLow > r.resting, "a day uses more than lying still");
  }
  // FAO/WHO/UNU bands, as printed in the report.
  assert.deepEqual(activityLevels.map((l) => [l.low, l.high]), [[1.4, 1.69], [1.7, 1.99], [2.0, 2.4]]);
});

test("protein ranges match their sources", () => {
  assert.deepEqual(proteinNeeds({ weightKg: 70, situation: "general" }), { lowGrams: 60, highGrams: 60, lowPerKg: 0.83, highPerKg: 0.83 });
  assert.deepEqual(proteinNeeds({ weightKg: 70, situation: "older" }), { lowGrams: 70, highGrams: 85, lowPerKg: 1.0, highPerKg: 1.2 });
  assert.deepEqual(proteinNeeds({ weightKg: 70, situation: "muscle" }), { lowGrams: 110, highGrams: 155, lowPerKg: 1.6, highPerKg: 2.2 });
  // Nothing above 2.2 g per kg is ever suggested.
  assert.ok(proteinSituations.every((s) => s.high <= 2.2 && s.low >= 0.83));
});

test("one-rep max: both equations, and one repetition is the weight itself", () => {
  const five = oneRepMax({ weight: 100, reps: 5 });
  close(five.brzycki, 112.5);
  close(five.epley, 116.667, 0.001);
  assert.equal(five.low, five.brzycki);
  assert.equal(five.high, five.epley);
  assert.deepEqual(oneRepMax({ weight: 100, reps: 1 }), { epley: 100, brzycki: 100, low: 100, high: 100 });
  // At 10 repetitions the two equations agree exactly: 4/3 of the weight.
  const ten = oneRepMax({ weight: 90, reps: 10 });
  close(ten.epley, 120);
  close(ten.brzycki, 120);
  // An estimate is never below the weight actually lifted.
  for (let reps = 1; reps <= 10; reps++) assert.ok(oneRepMax({ weight: 60, reps }).low >= 60);
});

test("working weights are rounded down to what can be loaded", () => {
  assert.deepEqual(percentTable(112.5, 2.5, [90, 80]), [
    { percent: 90, weight: 100 },
    { percent: 80, weight: 90 },
  ]);
  assert.deepEqual(percentTable(250, 5, [85]), [{ percent: 85, weight: 210 }]);
  for (const row of percentTable(137, 2.5)) {
    assert.ok(row.weight <= (137 * row.percent) / 100, "never rounded up");
    assert.equal(row.weight % 2.5, 0);
  }
});

test("heart rate zones: predicted maximum and both methods", () => {
  assert.equal(predictedMaxHeartRate(40), 180);
  const byMax = heartRateZones({ age: 40 });
  assert.equal(byMax.method, "max");
  assert.deepEqual(
    byMax.zones.map((z) => [z.id, z.low, z.high]),
    [
      ["light", 103, 113],
      ["moderate", 115, 137],
      ["vigorous", 139, 171],
    ],
  );
  const byReserve = heartRateZones({ age: 40, restingHr: 60 });
  assert.equal(byReserve.method, "reserve");
  assert.deepEqual(
    byReserve.zones.map((z) => [z.id, z.low, z.high]),
    [
      ["light", 96, 107],
      ["moderate", 108, 131],
      ["vigorous", 132, 167],
    ],
  );
  // No zone ever reaches past the predicted maximum, at any age.
  for (let age = limits.age.min; age <= limits.age.max; age++) {
    for (const resting of [undefined, 40, 70, 100]) {
      const z = heartRateZones({ age, restingHr: resting });
      assert.ok(z.zones.every((zone) => zone.high <= z.maxHeartRate && zone.low < zone.high), `age ${age}, resting ${resting}`);
    }
  }
});

test("inputs outside sensible adult limits get a plain message, not a result", () => {
  assert.equal(outOfRange(30, limits.age, "age", "years"), null);
  assert.equal(outOfRange(17, limits.age, "age", "years"), "Age should be between 18 and 90 years.");
  assert.equal(outOfRange(700, limits.weightKg, "weight", "kg"), "Weight should be between 35 and 250 kg.");
  assert.equal(outOfRange(NaN, limits.weightKg, "weight", "kg"), "Enter weight as a number.");
  assert.equal(limits.age.min, 18, "the calculators are for adults");
  assert.equal(limits.reps.max, 10);
});

test("every tool has sources, and every listed source is used and has what a reader needs to find it", () => {
  const used = new Set<string>();
  for (const tool of tools) {
    const refs = referencesFor(tool.references);
    assert.equal(refs.length, tool.references.length, `${tool.slug}: a reference id is not in the list`);
    assert.ok(refs.length >= 2, `${tool.slug} has sources`);
    tool.references.forEach((id) => used.add(id));
  }
  for (const ref of toolReferences) {
    assert.ok(used.has(ref.id), `${ref.id} is listed but no tool uses it`);
    assert.match(ref.citation, /\b(19|20)\d\d\b/, `${ref.id} has a year`);
    assert.ok(ref.url || ref.note, `${ref.id} has a link, or a note saying why not`);
    if (ref.url) assert.match(ref.url, /^https:\/\//);
  }
  // Each protein situation points at a real source.
  for (const s of proteinSituations) assert.ok(toolReferences.some((r) => r.id === s.source), s.id);
});
