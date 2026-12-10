import { chartScale, toNumber, type StudyChart as Chart } from "@/lib/charts";

/**
 * Draws one chart of a study's own numbers.
 *
 * It is built from ordinary page elements, not a picture, so labels wrap on a
 * phone, text can be selected and enlarged, and it needs no JavaScript. The
 * drawing itself is hidden from screen readers; the sentence under it and the
 * table say the same thing in words and numbers.
 */

const pct = (n: number) => `${Math.min(100, Math.max(0, n)).toFixed(2)}%`;

function Gridlines({ positions, reference }: { positions: number[]; reference?: number }) {
  return (
    <>
      {positions.map((p) => (
        <span key={p} className="absolute inset-y-0 w-px bg-line" style={{ left: pct(p) }} />
      ))}
      {reference !== undefined && (
        <span className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-ink-faint" style={{ left: pct(reference) }} />
      )}
    </>
  );
}

export default function StudyChart({
  chart,
  sourceHref,
  headingLevel = 3,
}: {
  chart: Chart;
  /** Link to the paper the numbers come from */
  sourceHref: string;
  headingLevel?: 2 | 3;
}) {
  const scale = chartScale(chart);
  const tickPositions = scale.ticks.map(scale.position);
  const reference = chart.reference ? scale.position(toNumber(chart.reference.value)) : undefined;
  const hasRanges = chart.rows.some((r) => r.low !== undefined);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const readout = (row: Chart["rows"][number]) =>
    row.low !== undefined && row.high !== undefined ? `${row.value} (${row.low} to ${row.high})` : row.value;

  return (
    <figure className="card p-5 md:p-6">
      <figcaption className="mb-5">
        <Heading className="mb-1 text-[1.2rem] leading-snug">{chart.title}</Heading>
        <p className="text-[0.95rem] text-ink-soft">
          {chart.measure}, shown as {chart.unit}
          {hasRanges && chart.rangeLabel ? `. The line through each dot is the ${chart.rangeLabel}` : ""}.
        </p>
        <p className="mt-1 text-[0.9rem] text-ink-faint">
          {chart.population}
          {chart.period ? ` · ${chart.period}` : ""}
        </p>
      </figcaption>

      <div aria-hidden="true" className="text-[0.92rem]">
        {chart.rows.map((row) => {
          const at = scale.position(toNumber(row.value));
          return (
            <div
              key={row.label}
              className="grid grid-cols-1 items-center gap-x-4 rounded-md px-1 transition-colors hover:bg-sunk sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]"
            >
              <div className="flex items-baseline justify-between gap-3 pt-2 sm:py-3">
                <span className="font-semibold text-ink">{row.label}</span>
                {/* On a phone the numbers sit beside the label, so the drawing can use the full width. */}
                {chart.kind === "interval" && (
                  <span className="shrink-0 tabular-nums text-ink sm:hidden">
                    <span className="font-semibold">{row.value}</span>
                    {row.low !== undefined && (
                      <span className="text-ink-soft">
                        {" "}
                        ({row.low} to {row.high})
                      </span>
                    )}
                  </span>
                )}
              </div>
              {chart.kind === "bars" ? (
                // The gutter on the right keeps the number at the tip of the longest bar on the page.
                <div className="relative mr-16 h-11">
                  <Gridlines positions={tickPositions} />
                  <span
                    className="absolute left-0 top-1/2 h-5 -translate-y-1/2 rounded-r bg-chart-mark"
                    style={{ width: pct(at), minWidth: "2px" }}
                  />
                  <span
                    className="absolute top-1/2 -translate-y-1/2 pl-2 font-semibold tabular-nums text-ink"
                    style={{ left: pct(at) }}
                  >
                    {row.value}
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-1 items-center gap-x-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="relative mx-2 h-11">
                    <Gridlines positions={tickPositions} reference={reference} />
                    {row.low !== undefined && row.high !== undefined && (
                      <span
                        className="absolute top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-chart-mark"
                        style={{
                          left: pct(scale.position(toNumber(row.low))),
                          width: pct(scale.position(toNumber(row.high)) - scale.position(toNumber(row.low))),
                        }}
                      />
                    )}
                    <span
                      className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-chart-mark ring-2 ring-surface"
                      style={{ left: pct(at) }}
                    />
                  </div>
                  <div className="hidden w-[8.5rem] text-right tabular-nums text-ink sm:block">
                    <span className="font-semibold">{row.value}</span>
                    {row.low !== undefined && (
                      <span className="text-ink-soft">
                        {" "}
                        ({row.low} to {row.high})
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* The axis, lined up with the plots above */}
        <div className="grid grid-cols-1 gap-x-4 px-1 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)]">
          <div className="hidden sm:block" />
          <div className={chart.kind === "bars" ? "" : "grid grid-cols-1 gap-x-3 sm:grid-cols-[minmax(0,1fr)_auto]"}>
            <div className={`relative h-6 border-t border-line-strong ${chart.kind === "bars" ? "mr-16" : "mx-2"}`}>
              {scale.ticks.map((tick, i) => (
                <span
                  key={tick}
                  className="absolute top-1 -translate-x-1/2 text-[0.8rem] tabular-nums text-ink-faint"
                  style={{ left: pct(tickPositions[i]) }}
                >
                  {scale.labels[i]}
                </span>
              ))}
            </div>
            {chart.kind === "interval" && <div className="hidden w-[8.5rem] sm:block" />}
          </div>
        </div>
        {chart.reference && (
          <p className="mt-3 flex items-center gap-2 text-[0.88rem] text-ink-soft">
            <span className="inline-block h-4 w-0.5 shrink-0 bg-ink-faint" />
            The darker vertical line marks {chart.reference.value}: {chart.reference.label}.
          </p>
        )}
      </div>

      <p className="mt-5 text-ink">
        <span className="font-semibold">In words:</span> {chart.alt}
      </p>
      {chart.note && <p className="mt-2 text-[0.95rem] text-ink-soft">{chart.note}</p>}

      <details className="mt-4 rounded-lg border border-line">
        <summary className="flex min-h-11 cursor-pointer items-center px-4 font-semibold text-link">
          Show these numbers as a table
        </summary>
        <div className="overflow-x-auto px-4 pb-4">
          <table className="w-full text-left text-[0.95rem]">
            <caption className="sr-only">
              {chart.title}. {chart.measure}, {chart.unit}.
            </caption>
            <thead>
              <tr className="border-b border-line-strong text-ink-soft">
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Group
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  {chart.unit}
                </th>
                {hasRanges && (
                  <th scope="col" className="py-2 font-semibold">
                    {chart.rangeLabel}
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {chart.rows.map((row) => (
                <tr key={row.label} className="border-b border-line last:border-0">
                  <th scope="row" className="py-2 pr-4 font-normal text-ink">
                    {row.label}
                  </th>
                  <td className="py-2 pr-4 tabular-nums text-ink">{row.value}</td>
                  {hasRanges && (
                    <td className="py-2 tabular-nums text-ink">
                      {row.low !== undefined ? `${row.low} to ${row.high}` : "Not reported"}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <p className="mt-4 text-[0.88rem] text-ink-faint">
        Numbers exactly as reported in{" "}
        <a href={sourceHref} className="text-link underline underline-offset-2">
          the original study
        </a>{" "}
        ({chart.source}). Nothing in this chart was estimated or calculated by us.
        <span className="sr-only"> Read as text: {chart.rows.map((r) => `${r.label}: ${readout(r)}`).join("; ")}.</span>
      </p>
    </figure>
  );
}
