import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import SavedList from "@/components/SavedList";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Saved summaries",
  description: "The summaries you have saved on this device.",
  path: "/saved",
  // A personal list: nothing here for a search engine.
  noindex: true,
});

export default function SavedPage() {
  return (
    <>
      <PageHeader
        trail={[{ name: "Saved summaries", href: "/saved" }]}
        title="Saved summaries"
        lead="Your list is kept in this browser only. There is no account, nothing is sent to us, and clearing your browser data removes it."
      />
      <div className="container-page py-10 md:py-14">
        <noscript>
          <p className="mb-6 max-w-2xl rounded-lg bg-warn-bg p-4 text-warn">
            Saved summaries need JavaScript, which is switched off in your browser, so your list cannot be shown.
          </p>
        </noscript>
        <SavedList />
      </div>
    </>
  );
}
