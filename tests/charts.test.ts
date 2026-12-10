/**
 * Charts may only show what a study reported. These tests cover the rules
 * that refuse a chart with a problem, the check that every number in a chart
 * is also printed in the summary's text, and the axis arithmetic. The last
 * tests run those rules over every chart that is actually published.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import matter from "gray-matter";
import { getAllArticles } from "../src/lib/articles";
import {
  axisTicks,
  chartNumbers,
  chartScale,
  numberAppearsIn,
  numbersMissingFrom,
  parseChart,
  tickLabels,
  toNumber,
  type StudyChart,
} from "../src/lib/charts";

const good = {
  kind: "interval",
  title: "Risk by sleep length",
  measure: "Risk of death compared with the middle group",
  unit: "relative risk",
  population: "1.4 million adults",
  rangeLabel: "likely range",
  reference: { value: "1", label: "the same risk" },
  alt: "Short sleepers 1.12, long sleepers 1.30.",
  source: "abstract",
  rows: [
    { label: "Short sleepers", value: "1.12", low: "1.06", high: "1.18" },
    { label: "Long sleepers", value: "1.30", low: "1.22", high: "1.38" },
  ],
};

function problemsOf(raw: unknown): string[] {
  const result = parseChart(raw);
  return "problems" in result ? result.problems : [];
}
function chartOf(raw: unknown): StudyChart {
  const result = parseChart(raw);
  assert.ok("chart" in result, "problems" in result ? result.problems.join("; ") : "");
  return result.chart;
}

test("a complete chart is accepted and keeps numbers exactly as written", () => {
  const chart = chartOf(good);
  assert.equal(chart.rows[1].value, "1.30", "the trailing zero the paper printed is kept");
  assert.deepEqual(chartNumbers(chart), ["1.12", "1.06", "1.18", "1.30", "1.22", "1.38"]);
});

test("a chart with a problem is refused, with a reason", () => {
  assert.match(problemsOf({ ...good, kind: "pie" }).join(" "), /kind/);
  assert.match(problemsOf({ ...good, alt: "" }).join(" "), /"alt" is missing/);
  assert.match(problemsOf({ ...good, unit: undefined }).join(" "), /"unit" is missing/);
  assert.match(problemsOf({ ...good, source: " " }).join(" "), /"source" is missing/);
  assert.match(problemsOf({ ...good, rows: [good.rows[0]] }).join(" "), /at least 2 rows/);
  assert.match(problemsOf({ ...good, rows: Array(9).fill(good.rows[0]) }).join(" "), /at most 8/);
  // A number typed without quotes has already lost how it was printed (1.30 becomes 1.3).
  assert.match(problemsOf({ ...good, rows: [{ ...good.rows[0], value: 1.12 }, good.rows[1]] }).join(" "), /written as text/);
  assert.match(problemsOf({ ...good, rows: [{ ...good.rows[0], value: "about 1.1" }, good.rows[1]] }).join(" "), /written as text/);
  assert.match(problemsOf({ ...good, rows: [{ ...good.rows[0], value: "1.50" }, good.rows[1]] }).join(" "), /not inside its range/);
  assert.match(problemsOf({ ...good, rows: [{ label: "Short", value: "1.12", low: "1.06" }, good.rows[1]] }).join(" "), /both "low" and "high"/);
  assert.match(problemsOf({ ...good, rangeLabel: undefined }).join(" "), /rangeLabel/);
  assert.match(problemsOf({ ...good, reference: undefined }).join(" "), /reference/);
  assert.match(problemsOf({ ...good, rows: [{ label: "Short", value: "1.12" }, good.rows[1]] }).join(" "), /needs "low" and "high"/);
  assert.match(
    problemsOf({ ...good, kind: "bars", reference: undefined, rows: [{ label: "A", value: "-2" }, { label: "B", value: "3" }] }).join(" "),
    /cannot show a negative value/,
  );
  assert.ok(problemsOf(null).length > 0);
  assert.ok(problemsOf("a chart").length > 0);
});

test("a number counts as printed only when it stands on its own in the text", () => {
  assert.equal(numberAppearsIn("1.30", "relative risk 1.30, likely range 1.22 to 1.38"), true);
  assert.equal(numberAppearsIn("1.3", "relative risk 1.30"), false, "1.3 is not 1.30");
  assert.equal(numberAppearsIn("12", "a 112% rise"), false);
  assert.equal(numberAppearsIn("12", "12.5 kg"), false);
  assert.equal(numberAppearsIn("12", "about 12% higher"), true);
  assert.equal(numberAppearsIn("12", "12."), true, "a full stop after the number is fine");
  assert.equal(numberAppearsIn("0.059", "(0.059% per hour, compared with 0.072% per hour)"), true);
  assert.equal(numberAppearsIn("59", "0.059% per hour"), false);
  assert.equal(numberAppearsIn("-3.5", "a change of −3.5 kg"), true, "a typographic minus sign is read as a minus");
  assert.equal(numberAppearsIn("8", "**8%** for coronary heart disease"), true);
});

test("a chart with a number the text does not state is caught", () => {
  const chart = chartOf(good);
  const body = "Short sleepers: relative risk 1.12, likely range 1.06 to 1.18. Long sleepers: 1.30, likely range 1.22 to 1.38.";
  assert.deepEqual(numbersMissingFrom(chart, body), []);
  assert.deepEqual(numbersMissingFrom(chart, body.replace("1.38", "1.39")), ["1.38"]);
  // A rounded or recalculated number is a different number.
  const rounded = chartOf({ ...good, rows: [good.rows[0], { label: "Long sleepers", value: "1.3", low: "1.22", high: "1.38" }] });
  assert.deepEqual(numbersMissingFrom(rounded, body), ["1.3"]);
});

test("axes use round steps, cover the data, and bars start at zero", () => {
  assert.deepEqual(axisTicks([0.072, 0.059], true), [0, 0.02, 0.04, 0.06, 0.08]);
  assert.deepEqual(axisTicks([16, 10, 8, 3], true), [0, 5, 10, 15, 20]);
  assert.deepEqual(axisTicks([1, 1.06, 1.38], false), [1, 1.1, 1.2, 1.3, 1.4]);
  assert.deepEqual(axisTicks([0.6, 1, 1.38], false), [0.6, 0.8, 1, 1.2, 1.4]);
  assert.deepEqual(axisTicks([5, 5], true), [0, 2, 4, 6]);
  assert.deepEqual(tickLabels([1, 1.1, 1.2]), ["1.0", "1.1", "1.2"]);
  assert.deepEqual(tickLabels([0, 5, 10]), ["0", "5", "10"]);
  for (const values of [[3, 97], [0.001, 0.004], [120, 4800], [1.01, 1.02]]) {
    const ticks = axisTicks(values, false);
    assert.ok(ticks[0] <= Math.min(...values) && ticks[ticks.length - 1] >= Math.max(...values), `${values} is covered by ${ticks}`);
    assert.ok(ticks.length >= 3 && ticks.length <= 8, `${values} gives a sensible number of ticks: ${ticks}`);
  }
});

test("positions along the axis are proportional, so a bar twice as long means twice as much", () => {
  const bars = chartOf({
    ...good,
    kind: "bars",
    reference: undefined,
    rangeLabel: undefined,
    rows: [
      { label: "A", value: "5" },
      { label: "B", value: "10" },
    ],
  });
  const scale = chartScale(bars);
  assert.equal(scale.position(0), 0);
  assert.equal(scale.position(10), 2 * scale.position(5));
  const interval = chartScale(chartOf(good));
  assert.ok(interval.position(1) >= 0 && interval.position(1.38) <= 100);
  assert.ok(interval.position(1.12) < interval.position(1.3));
});

// ---- The charts that are actually published ----

const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");
const published = fs
  .readdirSync(ARTICLES_DIR)
  .filter((f) => f.endsWith(".md"))
  .map((file) => {
    const { data, content } = matter(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
    return { file, data, content };
  })
  .filter((a) => Array.isArray(a.data.charts) && a.data.charts.length > 0);

test("every published chart is complete, and each of its numbers is printed in the summary's own text", () => {
  assert.ok(published.length > 0, "at least one summary has a chart");
  for (const { file, data, content } of published) {
    for (const raw of data.charts) {
      const result = parseChart(raw);
      assert.ok("chart" in result, `${file}: ${"problems" in result ? result.problems.join("; ") : ""}`);
      const { chart } = result;
      assert.deepEqual(numbersMissingFrom(chart, content), [], `${file}: "${chart.title}" shows numbers the text does not state`);
      // The sentence that reads the chart out may not bring in numbers of its own either.
      const allowed = chart.reference ? [chart.reference.value] : [];
      for (const n of chart.alt.match(/\d+(\.\d+)?/g) ?? []) {
        assert.ok(allowed.includes(n) || numberAppearsIn(n, content), `${file}: the text alternative mentions ${n}, which the summary does not state`);
      }
      // Every row of the chart is named in its text alternative's numbers.
      for (const row of chart.rows) assert.ok(chart.alt.includes(row.value), `${file}: the text alternative leaves out ${row.label} (${row.value})`);
      assert.ok(chart.rows.every((r) => Number.isFinite(toNumber(r.value))));
    }
  }
});

test("a summary that gained a chart says so in its revision history, and the site shows every chart that is in the files", () => {
  const articles = getAllArticles();
  for (const { file, data } of published) {
    const article = articles.find((a) => `${a.slug}.md` === file);
    assert.ok(article, file);
    assert.equal(article.charts.length, data.charts.length, `${file}: a chart was dropped when the page was built`);
    assert.ok(
      article.corrections.some((c) => /chart/i.test(c.note)) || article.date >= "2026-12-11",
      `${file}: a chart was added to an already published summary without a note in its history`,
    );
  }
});
