/**
 * Visitor statistics: the groundwork, switched off.
 *
 * Today the site collects nothing, and nothing in this file sends anything
 * anywhere. No provider is installed. This file fixes, ahead of time, WHAT may
 * ever be counted, so that switching a provider on later cannot quietly start
 * collecting more. Setup steps are in docs/analytics-setup.md.
 *
 * The rules, enforced by `cleanEvent` and by tests:
 *  - An event is a name from the list below plus a few properties.
 *  - A property is one of a fixed set of words, true/false, or a rough size
 *    band. Never free text: no search words, no typed numbers.
 *  - Nothing about a visitor's body or health is ever a property: not weight,
 *    height, age, a calculator's input or its result.
 *  - No identifier of the visitor or their device is created or stored.
 */

/** Rough size bands, so a count is useful without being exact. */
export const bands = ["0", "1-5", "6-20", "21+"] as const;
export type Band = (typeof bands)[number];

export function band(n: number): Band {
  if (!Number.isFinite(n) || n <= 0) return "0";
  if (n <= 5) return "1-5";
  if (n <= 20) return "6-20";
  return "21+";
}

type Allowed = readonly string[] | "boolean";

/**
 * Every event that may ever be sent, with the properties it may carry and the
 * values each may take. Page views are counted by a provider on its own and
 * are not listed here.
 */
export const events = {
  /** A plan was made in the plan finder. Body details are never included. */
  plan_built: {
    goal: ["muscle", "strength", "fat-loss", "health"],
    days: ["2", "3", "4", "5", "6"],
    level: ["beginner", "intermediate", "advanced"],
    minutes: ["30", "45", "60", "75"],
    equipment: ["gym", "dumbbells", "bodyweight"],
    priority: "boolean",
  },
  /** A plan was copied, saved as a file or printed. */
  plan_exported: {
    how: ["copy", "file", "print"],
    from: ["finder", "ready-made"],
  },
  /** An exercise was swapped for its alternative. Which exercise is not recorded. */
  exercise_swapped: {},
  /** A calculator showed a result. What was typed and what came out are never included. */
  tool_used: {
    tool: ["protein", "energy", "one-rep-max", "heart-rate-zones"],
  },
  /** The research library was searched or filtered. The words typed are never included. */
  library_searched: {
    words: "boolean",
    filters: "boolean",
    results: bands,
  },
  /** A summary was saved to, or removed from, the reading list in the browser. */
  summary_saved: {
    saved: "boolean",
  },
  /** Someone signed up for the newsletter. The address is never included. */
  newsletter_signup: {
    place: ["weekly", "footer", "summary"],
  },
  /** A page that does not exist was opened. Only the first part of the address is kept. */
  not_found: {
    section: ["articles", "topics", "workouts", "tools", "consensus", "myths", "other"],
  },
} as const satisfies Record<string, Record<string, Allowed>>;

export type EventName = keyof typeof events;
export type EventProps = Record<string, string | boolean>;
export type CleanEvent = { name: EventName; props: EventProps };

/**
 * Checks an event against the list. Returns it with only allowed properties,
 * or null when the name is unknown or any given property is not allowed. A bad
 * event is dropped whole, so a mistake in the code cannot leak a stray value.
 */
export function cleanEvent(name: string, props: Record<string, unknown> = {}): CleanEvent | null {
  if (!Object.hasOwn(events, name)) return null;
  const spec = events[name as EventName] as Record<string, Allowed>;
  const clean: EventProps = {};
  for (const [key, value] of Object.entries(props)) {
    if (!Object.hasOwn(spec, key)) return null;
    const allowed = spec[key];
    if (allowed === "boolean") {
      if (typeof value !== "boolean") return null;
      clean[key] = value;
    } else {
      if (typeof value !== "string" || !allowed.includes(value)) return null;
      clean[key] = value;
    }
  }
  return { name: name as EventName, props: clean };
}

/** Which provider is switched on. Empty today, which means nothing is collected. */
export function analyticsProvider(): string {
  return (process.env.NEXT_PUBLIC_ANALYTICS ?? "").trim();
}

type Sink = (event: CleanEvent) => void;

let sink: Sink | null = null;

/**
 * Connects a provider. Nothing calls this today. A future provider component
 * would call it once, and only when `analyticsProvider()` names that provider.
 */
export function setAnalyticsSink(next: Sink | null): void {
  sink = next;
}

/**
 * Records an event, if a provider is connected and the event passes the rules.
 * With no provider, which is the case today, this does nothing at all.
 * Returns whether anything was handed on, for tests.
 */
export function track(name: EventName, props: Record<string, unknown> = {}): boolean {
  if (!sink) return false;
  const event = cleanEvent(name, props);
  if (!event) return false;
  try {
    sink(event);
  } catch {
    // Statistics must never break the page.
    return false;
  }
  return true;
}
