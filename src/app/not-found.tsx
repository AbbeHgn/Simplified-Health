import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-24 text-center">
      <h1 className="text-4xl mb-4">That page isn&apos;t here</h1>
      <p className="text-xl text-ink-soft mb-8">It may have moved, or the link was mistyped.</p>
      <Link
        href="/"
        className="rounded-full bg-button px-6 py-3 font-semibold text-white hover:bg-button-hover"
      >
        Back to the start
      </Link>
    </div>
  );
}
