"use client";

import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";

/**
 * Copy a plan as text, or save it as a text file. Both happen in the browser:
 * the plan is not sent anywhere.
 */
export default function ExportButtons({ text, fileName }: { text: string; fileName: string }) {
  const [status, setStatus] = useState<"" | "copied" | "failed">("");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      // No clipboard access (an old browser or a blocked permission). The file download still works.
      setStatus("failed");
    }
    setTimeout(() => setStatus(""), 3000);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <button type="button" onClick={copy} className="no-print btn btn-secondary">
        {status === "copied" ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
        <span aria-live="polite">
          {status === "copied"
            ? "Copied"
            : status === "failed"
              ? "Could not copy, try the file"
              : "Copy as text"}
        </span>
      </button>
      <button type="button" onClick={download} className="no-print btn btn-secondary">
        <Download aria-hidden className="h-4 w-4" />
        Save as text file
      </button>
    </>
  );
}
