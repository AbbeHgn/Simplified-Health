import { equipmentLabel, goalLabel, levelLabel } from "./plan";
import type { Plan } from "./types";

/**
 * A plan as plain text, for copying into a notes app or saving as a file.
 * It holds the same words and numbers as the page, nothing more.
 */
export function planToText(plan: Plan, siteUrl?: string): string {
  const { input } = plan;
  const lines: string[] = [];
  const blank = () => lines.push("");
  const heading = (text: string) => {
    blank();
    lines.push(text.toUpperCase());
  };
  const bullets = (items: string[]) => items.forEach((t) => lines.push(`- ${t}`));

  lines.push(plan.title);
  lines.push(
    [
      goalLabel[input.goal],
      plan.splitName,
      levelLabel[input.level],
      equipmentLabel[input.equipment],
      `${input.minutes} min sessions`,
    ].join(" | "),
  );
  blank();
  lines.push(plan.summary);
  if (plan.priority) {
    lines.push(priorityText(plan));
  }

  plan.days.forEach((day, i) => {
    heading(`Day ${i + 1}: ${day.name} (${day.weekday}, about ${day.estimatedMinutes} min)`);
    lines.push(day.focus);
    day.exercises.forEach((ex, n) => {
      lines.push(`${n + 1}. ${ex.name}: ${ex.sets} x ${ex.reps}, rest ${ex.rest}`);
      lines.push(`   ${ex.cue}`);
      if (ex.alternative) lines.push(`   Alternative: ${ex.alternative.name}`);
    });
  });

  heading("How hard to push");
  lines.push(plan.effort);
  heading("How to progress");
  bullets(plan.progression);
  heading("Eating");
  bullets(plan.nutrition);
  heading("Moving outside your sessions");
  bullets(plan.movement);
  heading("Rest and sleep");
  bullets(plan.recovery);
  heading("Good to know before you start");
  bullets(plan.notes);

  blank();
  lines.push(
    "This plan is general guidance built from published research. It is not medical advice and it does not know your health history.",
  );
  if (siteUrl) lines.push(`Made with the plan finder at ${siteUrl}/workouts/plan-finder`);

  return lines.join("\n") + "\n";
}

/** One or two sentences on what picking a priority muscle changed. Shared by the page and the text file. */
export function priorityText(plan: Plan): string {
  const p = plan.priority;
  if (!p) return "";
  const name = p.label.toLowerCase();
  if (p.extraSets <= 0) {
    return `Priority: ${name}. The standard plan already gives it as much as fits in sessions of ${plan.input.minutes} minutes without dropping a big lift, so nothing was changed.${plan.input.minutes < 75 ? " Longer sessions would make room." : ""}`;
  }
  const list = (names: string[]) => names.join(", ");
  const added = p.added.length > 0 ? ` Added for it: ${list(p.added)}.` : "";
  const dropped =
    p.dropped.length > 0
      ? ` Left out to keep sessions at about ${plan.input.minutes} minutes: ${list(p.dropped)}.`
      : "";
  return `Priority: ${name}. It gets ${p.extraSets} more ${p.extraSets === 1 ? "set" : "sets"} a week than the standard plan, ${p.sets} in total.${added}${dropped}`;
}

/** A file name such as "build-muscle-3-days.txt". */
export function planFileName(plan: Plan): string {
  const slug = plan.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "workout-plan"}.txt`;
}
