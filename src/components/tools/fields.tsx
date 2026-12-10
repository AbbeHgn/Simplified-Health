"use client";

import { useId } from "react";

/**
 * The form pieces the calculators share. Fields keep what was typed as text,
 * so "72,5" (a decimal comma) and a half-typed "7" are both handled without
 * the field fighting the person typing.
 */

/** Reads a typed number. A decimal comma is accepted. Returns NaN for anything that is not a plain number. */
export function parseNumber(text: string): number {
  const cleaned = text.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(cleaned) ? Number(cleaned) : NaN;
}

export type UnitSystem = "metric" | "imperial";

export function NumberField({
  label,
  value,
  onChange,
  unit,
  hint,
  error,
  whole = false,
  optional = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  unit: string;
  hint?: string;
  /** Shown under the field, and announced, once there is something to say */
  error?: string | null;
  /** Whole numbers only, which gives phones the simpler keypad */
  whole?: boolean;
  optional?: boolean;
}) {
  const id = useId();
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold text-ink">
        {label}
        {optional && <span className="font-normal text-ink-faint"> (optional)</span>}
      </label>
      <div className="flex max-w-[14rem] items-stretch">
        <input
          id={id}
          type="text"
          inputMode={whole ? "numeric" : "decimal"}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, 8))}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`min-h-12 w-full min-w-0 rounded-l-lg border bg-canvas px-3.5 text-ink ${
            error ? "border-warn" : "border-line-strong"
          }`}
        />
        <span
          aria-hidden
          className={`inline-flex items-center rounded-r-lg border border-l-0 bg-sunk px-3 text-[0.95rem] text-ink-soft ${
            error ? "border-warn" : "border-line-strong"
          }`}
        >
          {unit}
        </span>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-[0.9rem] text-ink-faint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[0.92rem] font-semibold text-warn">
          {error}
        </p>
      )}
    </div>
  );
}

export function Choice<T extends string>({
  legend,
  options,
  value,
  onChange,
  columns = false,
}: {
  legend: string;
  options: readonly { id: T; name: string; description?: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Lay short options side by side */
  columns?: boolean;
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 font-semibold text-ink">{legend}</legend>
      <div className={columns ? "flex flex-wrap gap-2" : "grid gap-2"}>
        {options.map((option) => {
          const checked = option.id === value;
          return (
            <label
              key={option.id}
              className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-link ${
                checked ? "border-primary bg-tint" : "border-line bg-surface hover:border-line-strong"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={checked}
                onChange={() => onChange(option.id)}
                className="mt-1 h-4 w-4 shrink-0 accent-[var(--primary)]"
              />
              <span>
                <span className="block font-semibold text-ink">{option.name}</span>
                {option.description && <span className="block text-[0.92rem] text-ink-soft">{option.description}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function UnitSwitch({ value, onChange }: { value: UnitSystem; onChange: (value: UnitSystem) => void }) {
  return (
    <Choice
      legend="Units"
      columns
      value={value}
      onChange={onChange}
      options={[
        { id: "metric", name: "Metric (kg, cm)" },
        { id: "imperial", name: "Imperial (lb, ft)" },
      ]}
    />
  );
}

/** The answer. It is announced to screen readers when it changes. */
export function ResultPanel({ ready, children }: { ready: boolean; children: React.ReactNode }) {
  return (
    <div aria-live="polite" className="rounded-xl bg-tint p-5 md:p-6">
      <h2 className="mb-3 text-[1.2rem]">Your estimate</h2>
      {ready ? children : <p className="text-ink-soft">Fill in the fields above and the estimate appears here. Nothing you type leaves your device.</p>}
    </div>
  );
}

export function Figure({ label, value, unit, note }: { label: string; value: string; unit: string; note?: string }) {
  return (
    <div>
      <p className="text-[0.92rem] font-semibold text-ink-soft">{label}</p>
      <p className="text-[2rem] font-semibold leading-tight text-ink">
        {value} <span className="text-base font-normal text-ink-soft">{unit}</span>
      </p>
      {note && <p className="mt-1 text-[0.92rem] text-ink-soft">{note}</p>}
    </div>
  );
}
