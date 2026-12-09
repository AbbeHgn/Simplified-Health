"use client";

import { useState, useSyncExternalStore } from "react";
import { Bookmark, BookmarkCheck, Check, Flag, Share2 } from "lucide-react";
import { getSaved, getSavedOnServer, subscribeSaved, toggleSaved } from "@/lib/saved";

/** Save, share and report buttons for a summary. */
export default function ArticleActions({
  slug,
  title,
  topic,
  url,
  reportHref,
}: {
  slug: string;
  title: string;
  topic: string;
  url: string;
  reportHref: string;
}) {
  const saved = useSyncExternalStore(subscribeSaved, getSaved, getSavedOnServer).some((x) => x.slug === slug);
  const [shared, setShared] = useState<"idle" | "copied" | "failed">("idle");
  const [saveFailed, setSaveFailed] = useState(false);

  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared("copied");
    } catch (err) {
      // The person closed the share sheet: nothing to report.
      if ((err as Error)?.name === "AbortError") return;
      setShared("failed");
    }
    window.setTimeout(() => setShared("idle"), 2500);
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => setSaveFailed(!toggleSaved({ slug, title, topic }))}
        aria-pressed={saved}
        className="btn btn-quiet"
      >
        {saved ? <BookmarkCheck aria-hidden className="h-4 w-4 text-link" /> : <Bookmark aria-hidden className="h-4 w-4" />}
        {saved ? "Saved" : "Save"}
      </button>
      <button type="button" onClick={share} className="btn btn-quiet">
        {shared === "copied" ? <Check aria-hidden className="h-4 w-4 text-link" /> : <Share2 aria-hidden className="h-4 w-4" />}
        {shared === "copied" ? "Link copied" : shared === "failed" ? "Could not copy" : "Share"}
      </button>
      <a href={reportHref} target="_blank" rel="noopener noreferrer" className="btn btn-quiet">
        <Flag aria-hidden className="h-4 w-4" />
        Report an inaccuracy
      </a>
      <span role="status" aria-live="polite" className="sr-only">
        {shared === "copied" ? "Link copied to the clipboard" : shared === "failed" ? "The link could not be copied" : ""}
      </span>
      <p role="status" aria-live="polite" className={saveFailed ? "basis-full text-[0.92rem] text-warn" : "sr-only"}>
        {saveFailed
          ? "This could not be saved. Your browser is blocking storage for this site, which private windows often do."
          : ""}
      </p>
    </div>
  );
}
