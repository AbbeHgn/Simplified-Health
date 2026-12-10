"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import PlanView from "./PlanView";
import PrintButton from "./PrintButton";
import ExportButtons from "./ExportButtons";
import { planFileName, planToText } from "@/lib/workouts/export";
import { site } from "@/lib/site";
import { track } from "@/lib/analytics";
import {
  buildPlan,
  cleanSwaps,
  equipmentHint,
  equipmentLabel,
  goalHint,
  goalLabel,
  isMuscle,
  isValidInput,
  levelHint,
  levelLabel,
  muscleLabel,
  options,
  toggleSwap,
} from "@/lib/workouts/plan";
import type { Days, Equipment, Goal, Level, Minutes, Muscle, PlanInput } from "@/lib/workouts/types";

/* ------------------------------------------------------------------ */
/* Answers are kept in this browser only, so a returning visitor finds  */
/* their plan again. Nothing is sent to a server.                       */
/* ------------------------------------------------------------------ */

const STORAGE_KEY = "simplified-health:plan-answers:v1";
const CHANGE_EVENT = "simplified-health:plan-answers";

type Units = "metric" | "imperial";

type Answers = {
  goal: Goal;
  days: Days;
  level: Level;
  minutes: Minutes;
  equipment: Equipment;
  /** A muscle to give extra sets, or "none" */
  priority: Muscle | "none";
  /** Exercises swapped for their alternative (see PlannedExercise.key) */
  swaps: string[];
  units: Units;
  weight: string;
  heightCm: string;
  heightFt: string;
  heightIn: string;
  age: string;
};

const defaults: Answers = {
  goal: "muscle",
  days: 3,
  level: "beginner",
  minutes: 45,
  equipment: "gym",
  priority: "none",
  swaps: [],
  units: "metric",
  weight: "",
  heightCm: "",
  heightFt: "",
  heightIn: "",
  age: "",
};

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

/* Some browsers block storage (private windows, strict settings). The answers are then
   kept in memory for this visit, so the plan still shows. It is gone when the page closes. */
let memory: string | null = null;
let storageBlocked = false;

function readStored(): string | null {
  if (storageBlocked) return memory;
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return memory;
  }
}

function writeStored(value: Answers | null) {
  const text = value ? JSON.stringify(value) : null;
  try {
    if (text) window.localStorage.setItem(STORAGE_KEY, text);
    else window.localStorage.removeItem(STORAGE_KEY);
    storageBlocked = false;
  } catch {
    storageBlocked = true;
  }
  memory = text;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const isStorageBlocked = () => storageBlocked;

function parseStored(raw: string | null): Answers | null {
  if (!raw) return null;
  try {
    const parsed = { ...defaults, ...(JSON.parse(raw) as Partial<Answers>) };
    if (!isValidInput(parsed)) return null;
    // Plans saved before these two answers existed, or edited by hand, fall back to the standard plan.
    return {
      ...parsed,
      priority: isMuscle(parsed.priority) ? parsed.priority : "none",
      swaps: cleanSwaps(parsed.swaps),
    };
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Turning what was typed into numbers                                 */
/* ------------------------------------------------------------------ */

function num(text: string): number | undefined {
  const cleaned = text.trim().replace(",", ".");
  if (cleaned === "") return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

type Errors = { weight?: string; height?: string; age?: string };

function toInput(a: Answers): { input: PlanInput; errors: Errors } {
  const errors: Errors = {};
  const input: PlanInput = {
    goal: a.goal,
    days: a.days,
    level: a.level,
    minutes: a.minutes,
    equipment: a.equipment,
  };
  if (a.priority !== "none") input.priority = a.priority;
  if (a.swaps.length > 0) input.swaps = a.swaps;

  const w = num(a.weight);
  if (w !== undefined) {
    const kg = a.units === "metric" ? w : w * 0.45359237;
    if (Number.isNaN(kg) || kg < 30 || kg > 300) {
      errors.weight =
        a.units === "metric"
          ? "Please enter a weight between 30 and 300 kg, or leave it empty."
          : "Please enter a weight between 66 and 660 lb, or leave it empty.";
    } else {
      input.weightKg = kg;
    }
  }

  let cm: number | undefined;
  if (a.units === "metric") {
    cm = num(a.heightCm);
  } else {
    const ft = num(a.heightFt);
    const inches = num(a.heightIn);
    if (ft !== undefined || inches !== undefined) cm = ((ft ?? 0) * 12 + (inches ?? 0)) * 2.54;
  }
  if (cm !== undefined) {
    if (Number.isNaN(cm) || cm < 120 || cm > 230) {
      errors.height =
        a.units === "metric"
          ? "Please enter a height between 120 and 230 cm, or leave it empty."
          : "Please enter a height between 4 ft and 7 ft 6 in, or leave it empty.";
    } else {
      input.heightCm = cm;
    }
  }

  const age = num(a.age);
  if (age !== undefined) {
    if (Number.isNaN(age) || age > 100 || age < 0) {
      errors.age = "Please enter an age up to 100, or leave it empty.";
    } else if (age < 13) {
      errors.age = "These plans are written for ages 13 and up.";
    } else {
      input.age = Math.floor(age);
    }
  }

  return { input, errors };
}

/* ------------------------------------------------------------------ */
/* Form pieces                                                         */
/* ------------------------------------------------------------------ */

function Question({
  step,
  title,
  hint,
  children,
}: {
  step: number;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-3">
        <span className="font-serif text-xl font-semibold text-ink">
          <span className="text-ink-faint mr-2">{step}.</span>
          {title}
        </span>
        {hint && <span className="block text-base text-ink-soft">{hint}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

function Choice({
  name,
  checked,
  onChange,
  label,
  hint,
  compact = false,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  hint?: string;
  compact?: boolean;
}) {
  return (
    <label
      className={`relative flex cursor-pointer flex-col rounded-xl border bg-surface transition
        ${compact ? "px-4 py-2.5 text-center" : "p-4"}
        ${checked ? "border-primary bg-tint shadow-sm" : "border-line hover:border-ink-faint"}
        has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="font-semibold text-ink">{label}</span>
      {hint && <span className="text-base text-ink-soft">{hint}</span>}
    </label>
  );
}

function TextField({
  id,
  label,
  suffix,
  value,
  onChange,
  error,
  placeholder,
}: {
  id: string;
  label: string;
  suffix: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block font-semibold text-ink mb-1">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-24 rounded-xl border bg-surface px-3 py-2 text-ink placeholder:text-ink-faint/70 ${
            error ? "border-primary" : "border-line"
          }`}
        />
        <span className="text-ink-soft">{suffix}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The plan finder                                                     */
/* ------------------------------------------------------------------ */

export default function PlanFinder() {
  const storedRaw = useSyncExternalStore(subscribe, readStored, () => null);
  const saved = useMemo(() => parseStored(storedRaw), [storedRaw]);
  const notRemembered = useSyncExternalStore(subscribe, isStorageBlocked, () => false);

  const [draft, setDraft] = useState<Answers>(defaults);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [scrollTick, setScrollTick] = useState(0);
  const [swapNote, setSwapNote] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const showPlan = saved !== null && !editing;
  const plan = useMemo(() => (saved ? buildPlan(toInput(saved).input) : null), [saved]);

  // After the plan is made, or the form reopened, bring it into view.
  useEffect(() => {
    if (scrollTick === 0) return;
    const el = showPlan ? resultRef.current : formRef.current;
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "start" });
  }, [scrollTick, showPlan]);

  const set = <K extends keyof Answers>(key: K, value: Answers[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const result = toInput(draft);
    setErrors(result.errors);
    if (Object.keys(result.errors).length > 0) return;
    // Swaps point at a place in the week, so they only carry over while the week keeps its shape.
    const sameWeek = saved !== null && saved.days === draft.days && saved.equipment === draft.equipment;
    writeStored({ ...draft, swaps: sameWeek ? draft.swaps : [] });
    // Counted only if visitor statistics are ever switched on. Weight, height and age are never part of it.
    track("plan_built", {
      goal: draft.goal,
      days: String(draft.days),
      level: draft.level,
      minutes: String(draft.minutes),
      equipment: draft.equipment,
      priority: draft.priority !== "none",
    });
    setSwapNote("");
    setEditing(false);
    setScrollTick((t) => t + 1);
  }

  function changeAnswers() {
    if (saved) setDraft(saved);
    setEditing(true);
    setScrollTick((t) => t + 1);
  }

  function swap(key: string, from: string, to: string) {
    if (!saved) return;
    writeStored({ ...saved, swaps: toggleSwap(saved.swaps, key) });
    track("exercise_swapped");
    setSwapNote(`${from} swapped for ${to}.`);
  }

  function resetSwaps() {
    if (!saved) return;
    writeStored({ ...saved, swaps: [] });
    setSwapNote("All swaps undone.");
  }

  function startOver() {
    writeStored(null);
    setDraft(defaults);
    setErrors({});
    setSwapNote("");
    setEditing(false);
    setScrollTick((t) => t + 1);
  }

  if (showPlan && plan) {
    const swapCount = plan.days.reduce((n, d) => n + d.exercises.filter((e) => e.swapped).length, 0);
    return (
      <div ref={resultRef} tabIndex={-1} className="scroll-mt-6 outline-none">
        <div className="no-print mb-8 flex flex-wrap items-center gap-3 rounded-xl bg-tint p-4 md:px-6">
          <p className="mr-auto text-ink">
            <span className="font-semibold">Here is your plan.</span>{" "}
            {notRemembered
              ? "Your browser does not allow this site to save it, so it will be gone when you leave this page. Print it or save it as text to keep it."
              : "It\u2019s saved in this browser, so you\u2019ll find it here next time."}
          </p>
          <button
            type="button"
            onClick={changeAnswers}
            className="rounded-md bg-primary px-5 py-2 text-base font-semibold text-on-primary hover:bg-primary-hover"
          >
            Change my answers
          </button>
          <PrintButton from="finder" />
          <ExportButtons text={planToText(plan, site.url)} fileName={planFileName(plan)} from="finder" />
          {swapCount > 0 && (
            <button
              type="button"
              onClick={resetSwaps}
              className="rounded-md px-3 py-2 text-base font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
            >
              Undo {swapCount === 1 ? "my swap" : `my ${swapCount} swaps`}
            </button>
          )}
          <button
            type="button"
            onClick={startOver}
            className="rounded-md px-3 py-2 text-base font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Start over
          </button>
        </div>
        <p role="status" className="sr-only">
          {swapNote}
        </p>
        <PlanView plan={plan} onSwap={swap} />
      </div>
    );
  }

  const errorList = Object.values(errors);

  return (
    <form
      ref={formRef}
      tabIndex={-1}
      onSubmit={submit}
      noValidate
      className="scroll-mt-6 space-y-10 card/60 p-5 outline-none md:p-8"
    >
      <Question step={1} title="What is your main goal?">
        <div className="grid gap-3 sm:grid-cols-2">
          {options.goals.map((g) => (
            <Choice
              key={g}
              name="goal"
              checked={draft.goal === g}
              onChange={() => set("goal", g)}
              label={goalLabel[g]}
              hint={goalHint[g]}
            />
          ))}
        </div>
      </Question>

      <Question
        step={2}
        title="How many days a week can you train?"
        hint="Pick what you can keep up in a normal week, not your best week."
      >
        <div className="grid grid-cols-5 gap-2 max-w-md">
          {options.dayOptions.map((d) => (
            <Choice
              key={d}
              name="days"
              compact
              checked={draft.days === d}
              onChange={() => set("days", d)}
              label={String(d)}
            />
          ))}
        </div>
      </Question>

      <Question step={3} title="How experienced are you with strength training?">
        <div className="grid gap-3 sm:grid-cols-3">
          {options.levels.map((l) => (
            <Choice
              key={l}
              name="level"
              checked={draft.level === l}
              onChange={() => set("level", l)}
              label={levelLabel[l]}
              hint={levelHint[l]}
            />
          ))}
        </div>
      </Question>

      <Question step={4} title="How long can each session be?">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 max-w-xl">
          {options.minuteOptions.map((m) => (
            <Choice
              key={m}
              name="minutes"
              compact
              checked={draft.minutes === m}
              onChange={() => set("minutes", m)}
              label={`${m} min`}
            />
          ))}
        </div>
      </Question>

      <Question step={5} title="What can you train with?">
        <div className="grid gap-3 sm:grid-cols-3">
          {options.equipments.map((eq) => (
            <Choice
              key={eq}
              name="equipment"
              checked={draft.equipment === eq}
              onChange={() => set("equipment", eq)}
              label={equipmentLabel[eq]}
              hint={equipmentHint[eq]}
            />
          ))}
        </div>
      </Question>

      <Question
        step={6}
        title="Is there a muscle you want to put first? (optional)"
        hint="It gets one more set on the exercises that mainly train it. Where a session is already full, a smaller exercise for another muscle makes room. The big lifts always stay, so in 30-minute sessions there is often no room."
      >
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 max-w-2xl">
          <Choice
            name="priority"
            compact
            checked={draft.priority === "none"}
            onChange={() => set("priority", "none")}
            label="No priority"
          />
          {options.muscles.map((m) => (
            <Choice
              key={m}
              name="priority"
              compact
              checked={draft.priority === m}
              onChange={() => set("priority", m)}
              label={muscleLabel[m]}
            />
          ))}
        </div>
      </Question>

      <Question
        step={7}
        title="A little about you (optional)"
        hint="Your weight and height set your protein target. Your age adjusts the step goal and safety notes. Skip anything you'd rather not share."
      >
        <div className="mb-4 inline-flex rounded-lg border border-line bg-surface p-1 text-base">
          {(["metric", "imperial"] as const).map((u) => (
            <label
              key={u}
              className={`cursor-pointer rounded-md px-4 py-1 font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-primary ${
                draft.units === u ? "bg-primary text-on-primary" : "text-ink-soft hover:text-ink"
              }`}
            >
              <input
                type="radio"
                name="units"
                className="sr-only"
                checked={draft.units === u}
                onChange={() => set("units", u)}
              />
              {u === "metric" ? "kg / cm" : "lb / ft"}
            </label>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <TextField
            id="weight"
            label="Weight"
            suffix={draft.units === "metric" ? "kg" : "lb"}
            value={draft.weight}
            onChange={(v) => set("weight", v)}
            error={errors.weight}
          />
          {draft.units === "metric" ? (
            <TextField
              id="height-cm"
              label="Height"
              suffix="cm"
              value={draft.heightCm}
              onChange={(v) => set("heightCm", v)}
              error={errors.height}
            />
          ) : (
            <div className="flex items-end gap-3">
              <TextField
                id="height-ft"
                label="Height"
                suffix="ft"
                value={draft.heightFt}
                onChange={(v) => set("heightFt", v)}
                error={errors.height}
              />
              <TextField
                id="height-in"
                label="Inches"
                suffix="in"
                value={draft.heightIn}
                onChange={(v) => set("heightIn", v)}
                error={errors.height}
              />
            </div>
          )}
          <TextField
            id="age"
            label="Age"
            suffix="years"
            value={draft.age}
            onChange={(v) => set("age", v)}
            error={errors.age}
          />
        </div>
        {errorList.length > 0 && (
          <ul role="alert" className="mt-4 space-y-1 text-base font-semibold text-link">
            {errors.weight && <li id="weight-error">{errors.weight}</li>}
            {errors.height && (
              <li id={draft.units === "metric" ? "height-cm-error" : "height-ft-error"}>{errors.height}</li>
            )}
            {errors.age && <li id="age-error">{errors.age}</li>}
          </ul>
        )}
      </Question>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-6">
        <button
          type="submit"
          className="rounded-md bg-primary px-7 py-3 font-semibold text-on-primary hover:bg-primary-hover"
        >
          Show my plan
        </button>
        {saved && (
          <button
            type="button"
            onClick={() => {
              setEditing(false);
              setScrollTick((t) => t + 1);
            }}
            className="font-semibold text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Keep my current plan
          </button>
        )}
        <p className="basis-full text-base text-ink-faint">
          Your answers stay in your browser. Nothing is sent to us or stored on a server.
        </p>
      </div>
    </form>
  );
}
