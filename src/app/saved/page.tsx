import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import SavedList from "@/components/SavedList";

export const metadata: Metadata = {
  title: "Saved summaries",
  description: "The summaries you have saved on this device.",
  alternates: { canonical: "/saved" },
  // A personal list: nothing here for a search engine.
  robots: { index: false, follow: true },
};

export default function SavedPage() {
  return (
    <div className="container-page py-10 md:py-14">
      <Breadcrumbs trail={[{ name: "Saved summaries", href: "/saved" }]} />
      <header className="mt-6 mb-8 max-w-2xl">
        <h1 className="mb-3 text-4xl">Saved summaries</h1>
        <p className="text-lg text-ink-soft">
          Your list is kept in this browser only. There is no account, nothing is sent to us, and clearing your
          browser data removes it.
        </p>
      </header>
      <SavedList />
    </div>
  );
}
