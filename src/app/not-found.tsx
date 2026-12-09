import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <span className="mx-auto mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-tint text-link">
        <Compass aria-hidden className="h-7 w-7" />
      </span>
      <h1 className="mb-4 text-4xl">That page isn&apos;t here</h1>
      <p className="mx-auto mb-8 max-w-md text-lg text-ink-soft">It may have moved, or the link was mistyped.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Back to the start
        </Link>
        <Link href="/research" className="btn btn-secondary">
          Browse the research
        </Link>
      </div>
    </div>
  );
}
