import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { analyticsProvider, band, bands, cleanEvent, events, setAnalyticsSink, track, type CleanEvent } from "../src/lib/analytics";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : /\.(ts|tsx)$/.test(e.name) ? [full] : [];
  });
}

test("nothing is collected today: no provider is set and nothing is handed on", () => {
  assert.equal(analyticsProvider(), "");
  assert.equal(track("plan_built", { goal: "muscle" }), false);
  assert.equal(track("exercise_swapped"), false);
});

test("no analytics package or outside script is part of the site", () => {
  const pkg = JSON.parse(read("package.json"));
  const names = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  for (const n of names) assert.doesNotMatch(n, /analytics|plausible|umami|gtag|posthog|segment|mixpanel|matomo/i);
  for (const file of walk(path.join(process.cwd(), "src"))) {
    const code = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(code, /googletagmanager|google-analytics|plausible\.io|cloudflareinsights|_vercel\/insights/, file);
    if (!file.endsWith(path.join("lib", "analytics.ts"))) {
      assert.doesNotMatch(code, /setAnalyticsSink\(/, `${file} connects a provider`);
    }
  }
  assert.doesNotMatch(read("next.config.ts"), /script-src[^"`]*https?:/);
});

test("an event may only carry fixed words, true/false or a size band", () => {
  for (const [name, spec] of Object.entries(events)) {
    for (const [key, allowed] of Object.entries(spec as Record<string, readonly string[] | "boolean">)) {
      assert.doesNotMatch(key, /weight|height|age|query|text|email|name|id|slug|url|path|result$|value/i, `${name}.${key}`);
      if (allowed !== "boolean") {
        assert.ok(Array.isArray(allowed) && allowed.length > 0 && allowed.length <= 8, `${name}.${key}`);
      }
    }
  }
});

test("events with anything outside the list are dropped whole", () => {
  assert.deepEqual(cleanEvent("plan_built", { goal: "muscle", days: "3", priority: true }), {
    name: "plan_built",
    props: { goal: "muscle", days: "3", priority: true },
  });
  assert.equal(cleanEvent("plan_built", { goal: "muscle", weightKg: 82 }), null);
  assert.equal(cleanEvent("plan_built", { goal: "get huge" }), null);
  assert.equal(cleanEvent("plan_built", { days: 3 }), null, "numbers are not passed through");
  assert.equal(cleanEvent("library_searched", { words: "creatine hair loss" }), null, "search words never pass");
  assert.equal(cleanEvent("library_searched", { words: true, filters: false, results: band(0) })?.props.results, "0");
  assert.equal(cleanEvent("tool_used", { tool: "protein", grams: "130" }), null);
  assert.equal(cleanEvent("made_up_event"), null);
  assert.equal(cleanEvent("constructor"), null);
  assert.equal(cleanEvent("newsletter_signup", { place: "weekly", email: "a@b.c" }), null);
});

test("size bands hide exact counts", () => {
  assert.deepEqual([band(0), band(1), band(5), band(6), band(20), band(21), band(999), band(-1), band(NaN)], ["0", "1-5", "1-5", "6-20", "6-20", "21+", "21+", "0", "0"]);
  assert.equal(bands.length, 4);
});

test("with a provider connected, only clean events reach it, and a failing provider cannot break the page", () => {
  const got: CleanEvent[] = [];
  setAnalyticsSink((e) => got.push(e));
  try {
    assert.equal(track("plan_exported", { how: "copy", from: "finder" }), true);
    assert.equal(track("plan_exported", { how: "copy", from: "finder", plan: "Build muscle" }), false);
    assert.equal(track("exercise_swapped"), true);
    assert.deepEqual(got, [
      { name: "plan_exported", props: { how: "copy", from: "finder" } },
      { name: "exercise_swapped", props: {} },
    ]);
    setAnalyticsSink(() => {
      throw new Error("provider is down");
    });
    assert.equal(track("exercise_swapped"), false);
  } finally {
    setAnalyticsSink(null);
  }
  assert.equal(track("exercise_swapped"), false);
});

test("the privacy page still tells the truth: no statistics, and a promise to say so first", () => {
  const privacy = read("src/app/privacy/page.tsx");
  assert.match(privacy, /no social media trackers or advertising scripts/);
  assert.match(privacy, /visitor statistics, this page\s+will be updated first/);
});
