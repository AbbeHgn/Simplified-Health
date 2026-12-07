"use client";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print rounded-full border border-line bg-paper px-5 py-2 text-base font-semibold text-ink hover:border-ink-faint"
    >
      Print or save as PDF
    </button>
  );
}
