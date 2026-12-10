/**
 * Charts of a study's own numbers.
 *
 * A chart here is never drawn from estimates or from numbers we worked out
 * ourselves. Every value is copied from the paper, has to appear in the text
 * of the summary as well (a test enforces this), and is written down as text
 * so that "1.30" stays "1.30". Two forms exist, because two forms are what the
 * published summaries need so far:
 *
 *  - "bars": a few amounts with the same unit, compared from a shared zero.
 *  - "interval": estimates with their likely range, set against a reference
 *    value such as "no difference".
 */

export type ChartKind = "bars" | "interval";

export type ChartRow = {
  label: string;
  /** The number exactly as the paper and the summary print it, for example "0.072" */
  value: string;
  /** Lower and upper end of the reported range (for example a 95% confidence interval) */
  low?: string;
  high?: string;
};

export type StudyChart = {
  kind: ChartKind;
  title: string;
  /** What the numbers measure, in plain words */
  measure: string;
  /** The unit, or how to read the number, for example "% per hour" or "relative risk" */
  unit: string;
  /** Who the numbers describe */
  population: string;
  /** The time span the numbers cover, when the paper gives one */
  period?: string;
  /** What the range means, for example "95% confidence interval" */
  rangeLabel?: string;
  /** A value to compare against, for example 1 = "the same risk as the comparison group" */
  reference?: { value: string; label: string };
  /** The chart read out as one or two sentences. The text alternative. */
  alt: string;
  /** A caution about reading the chart, when one is needed */
  note?: string;
  /** Where in the paper the numbers are, for example "Results section of the abstract" */
  source: string;
  rows: ChartRow[];
};

export const MAX_ROWS = 8;

/** A plain decimal number as text: "12", "0.072", "-3.5". No units, no thousands separators. */
const NUMBER = /^-?\d+(\.\d+)?$/;

export const toNumber = (text: string): number => Number(text);

const text = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);
/** YAML reads an unquoted 1.30 as the number 1.3, which loses how the paper printed it. Only text is accepted. */
const numeric = (v: unknown): string | undefined => (typeof v === "string" && NUMBER.test(v.trim()) ? v.trim() : undefined);

/**
 * Turns one entry of a summary's `charts` list into a chart, or says what is
 * wrong with it. Nothing is repaired or guessed: a chart with a problem is not
 * shown at all.
 */
export function parseChart(raw: unknown): { chart: StudyChart } | { problems: string[] } {
  const problems: string[] = [];
  const data = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const need = (key: string): string => {
    const value = text(data[key]);
    if (!value) problems.push(`"${key}" is missing`);
    return value ?? "";
  };

  const kind = data.kind === "bars" || data.kind === "interval" ? data.kind : undefined;
  if (!kind) problems.push('"kind" must be "bars" or "interval"');
  const title = need("title");
  const measure = need("measure");
  const unit = need("unit");
  const population = need("population");
  const alt = need("alt");
  const source = need("source");

  const rawRows = Array.isArray(data.rows) ? data.rows : [];
  if (rawRows.length < 2) problems.push("a chart needs at least 2 rows; one number is a sentence, not a chart");
  if (rawRows.length > MAX_ROWS) problems.push(`a chart may have at most ${MAX_ROWS} rows`);

  const rows: ChartRow[] = [];
  rawRows.forEach((entry, i) => {
    const row = (entry && typeof entry === "object" ? entry : {}) as Record<string, unknown>;
    const label = text(row.label);
    const value = numeric(row.value);
    if (!label) problems.push(`row ${i + 1}: "label" is missing`);
    if (!value) problems.push(`row ${i + 1}: "value" must be a number written as text, for example "0.072"`);
    const hasLow = row.low !== undefined && row.low !== null;
    const hasHigh = row.high !== undefined && row.high !== null;
    const low = hasLow ? numeric(row.low) : undefined;
    const high = hasHigh ? numeric(row.high) : undefined;
    if (hasLow !== hasHigh) problems.push(`row ${i + 1}: a range needs both "low" and "high"`);
    if ((hasLow && !low) || (hasHigh && !high)) problems.push(`row ${i + 1}: "low" and "high" must be numbers written as text`);
    if (value && low && high && !(toNumber(low) <= toNumber(value) && toNumber(value) <= toNumber(high))) {
      problems.push(`row ${i + 1}: the value ${value} is not inside its range ${low} to ${high}`);
    }
    if (kind === "bars" && value && toNumber(value) < 0) problems.push(`row ${i + 1}: bars start at zero and cannot show a negative value`);
    if (kind === "interval" && value && !(low && high)) problems.push(`row ${i + 1}: an interval chart needs "low" and "high" on every row`);
    if (label && value) rows.push({ label, value, ...(low && high ? { low, high } : {}) });
  });

  let reference: StudyChart["reference"];
  if (data.reference !== undefined) {
    const ref = (data.reference && typeof data.reference === "object" ? data.reference : {}) as Record<string, unknown>;
    const value = numeric(ref.value);
    const label = text(ref.label);
    if (!value || !label) problems.push('"reference" needs a "value" written as text and a "label"');
    else reference = { value, label };
  }
  if (kind === "interval" && !reference && data.reference === undefined) {
    problems.push('an interval chart needs a "reference" to compare against, such as the value that means no difference');
  }

  const rangeLabel = text(data.rangeLabel);
  if (rows.some((r) => r.low) && !rangeLabel) problems.push('"rangeLabel" is missing: say what the range is, for example "95% confidence interval"');

  if (problems.length > 0 || !kind) return { problems };
  return {
    chart: {
      kind,
      title,
      measure,
      unit,
      population,
      period: text(data.period),
      rangeLabel,
      reference,
      alt,
      note: text(data.note),
      source,
      rows,
    },
  };
}

/** Every number a chart shows, as printed. */
export function chartNumbers(chart: StudyChart): string[] {
  return chart.rows.flatMap((r) => [r.value, r.low, r.high]).filter((n): n is string => n !== undefined);
}

/**
 * Is this number printed in the text, as a number of its own? "1.3" is not
 * found in "1.30" or "11.3", and "12" is not found in "112" or "12.5".
 */
export function numberAppearsIn(number: string, body: string): boolean {
  const escaped = number.replace(/[.\-]/g, "\\$&");
  return new RegExp(`(?<![\\d.])${escaped}(?!\\d|\\.\\d)`).test(body.replace(/−/g, "-"));
}

/** The chart's numbers that the text does not contain. An empty list means the chart shows nothing new. */
export function numbersMissingFrom(chart: StudyChart, body: string): string[] {
  return chartNumbers(chart).filter((n) => !numberAppearsIn(n, body));
}

/**
 * Round, evenly spaced axis values that cover the data. `includeZero` is for
 * bars, whose length only means something when the axis starts at zero.
 */
export function axisTicks(values: number[], includeZero: boolean, target = 4): number[] {
  let min = Math.min(...values, ...(includeZero ? [0] : []));
  let max = Math.max(...values, ...(includeZero ? [0] : []));
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const rough = (max - min) / target;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= rough) ?? 10 * power;
  const first = Math.floor(min / step + 1e-9) * step;
  const ticks: number[] = [];
  for (let i = 0; first + i * step < max + step - 1e-9; i++) {
    // Rounding removes binary noise such as 0.30000000000000004.
    ticks.push(Number((first + i * step).toPrecision(12)));
  }
  return ticks;
}

/** Tick labels with just enough decimals to tell them apart. */
export function tickLabels(ticks: number[]): string[] {
  const decimals = Math.max(0, ...ticks.map((t) => (String(t).split(".")[1] ?? "").length));
  return ticks.map((t) => t.toFixed(Math.min(decimals, 4)));
}

export type ChartScale = {
  ticks: number[];
  labels: string[];
  /** Where a value sits along the axis, from 0 to 100 */
  position: (value: number) => number;
};

export function chartScale(chart: StudyChart): ChartScale {
  const values = [...chartNumbers(chart).map(toNumber), ...(chart.reference ? [toNumber(chart.reference.value)] : [])];
  const ticks = axisTicks(values, chart.kind === "bars");
  const min = ticks[0];
  const max = ticks[ticks.length - 1];
  return {
    ticks,
    labels: tickLabels(ticks),
    position: (value) => ((value - min) / (max - min)) * 100,
  };
}
