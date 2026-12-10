"use client";

import { Printer } from "lucide-react";
import { track } from "@/lib/analytics";

export default function PrintButton({ from = "ready-made" }: { from?: "finder" | "ready-made" }) {
  const print = () => {
    track("plan_exported", { how: "print", from });
    window.print();
  };
  return (
    <button type="button" onClick={print} className="no-print btn btn-secondary">
      <Printer aria-hidden className="h-4 w-4" />
      Print or save as PDF
    </button>
  );
}
