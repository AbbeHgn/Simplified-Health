import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About",
  description: "How Simplified Health picks studies, where they come from, and how we rate the evidence.",
  alternates: { canonical: "/about" },
};

const sources = [
  {
    group: "Where new studies come from",
    items: [
      {
        name: "PubMed",
        url: "https://pubmed.ncbi.nlm.nih.gov/",
        note: "The main database of medical and life-science research, run by the US National Library of Medicine. Over 40 million citations.",
      },
      {
        name: "Europe PMC",
        url: "https://europepmc.org/",
        note: "A free library of full-text, open-access papers, which lets us read studies in full rather than just the abstract.",
      },
      {
        name: "British Journal of Sports Medicine",
        url: "https://bjsm.bmj.com/",
        note: "Leading journal for exercise and sports medicine, including consensus statements and big reviews.",
      },
      {
        name: "European Journal of Applied Physiology",
        url: "https://link.springer.com/journal/421",
        note: "Research on how muscles and the body respond to exercise.",
      },
      {
        name: "Muscles (MDPI)",
        url: "https://www.mdpi.com/journal/muscles",
        note: "Open-access journal on muscle biology, nutrition and ageing.",
      },
      {
        name: "Journal of Muscle Research and Cell Motility",
        url: "https://link.springer.com/journal/10974",
        note: "Deeper research on how muscle works at the cell level.",
      },
    ],
  },
  {
    group: "Background and sanity checks",
    items: [
      {
        name: "MedlinePlus",
        url: "https://medlineplus.gov/",
        note: "Plain-language health information from the US National Library of Medicine. Public domain.",
      },
      {
        name: "Nutrition.gov",
        url: "https://www.nutrition.gov/",
        note: "Nutrition guidance from US public health agencies.",
      },
      {
        name: "Examine.com",
        url: "https://examine.com/",
        note: "Independent reviews of supplement and nutrition research. We link to it as further reading; we don't copy from it.",
      },
      {
        name: "Google Scholar",
        url: "https://scholar.google.com/",
        note: "Useful for finding related papers by hand. We link to it; we don't scrape it.",
      },
    ],
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <header className="max-w-3xl mb-12">
        <h1 className="text-4xl mb-4">About Simplified Health</h1>
        <p className="text-xl text-ink-soft">
          Good health research exists. Most of it is locked behind long words, paywalls and
          statistics. We read it and tell you what it says, in the words you would use with a
          friend.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="prose-cozy">
          <h2>How each summary is written</h2>
          <p>Every summary follows the same shape, so you always know where to look:</p>
          <ul>
            <li>
              <strong>The short version.</strong> Two or three takeaways you can act on.
            </li>
            <li>
              <strong>What they studied.</strong> Who took part, for how long, and what was measured.
            </li>
            <li>
              <strong>What they found.</strong> The actual result, with real numbers where they help.
            </li>
            <li>
              <strong>How strong is this evidence?</strong> An honest rating, including when a big
              study found nothing.
            </li>
            <li>
              <strong>What it means for you.</strong> Practical, careful, no hype.
            </li>
          </ul>
          <p>
            Difficult words are explained next to the article and in the{" "}
            <Link href="/glossary">glossary</Link>. Every summary links to the original study.
          </p>

          <h2>How we rate evidence</h2>
          <ul>
            <li>
              <strong>Strong:</strong> large randomised trials, or a meta-analysis of many good
              studies, pointing the same way.
            </li>
            <li>
              <strong>Moderate:</strong> good studies, but fewer of them, or mostly observational.
            </li>
            <li>
              <strong>Early:</strong> a small or single study. Interesting, not settled.
            </li>
            <li>
              <strong>Mixed:</strong> studies disagree, or a big trial didn&apos;t confirm earlier
              hopes.
            </li>
          </ul>

          <h2>Who writes the summaries</h2>
          <p>
            New studies are found automatically every day. An AI model reads each one and writes the
            summary, under strict rules: stick to what the paper says, give real numbers, rate the
            evidence honestly and skip anything it cannot explain accurately. Summaries written this
            way carry a note at the bottom, and every one links to the original so you can check.
          </p>

          <h2>How the workout plans are made</h2>
          <p>
            The <Link href="/workouts">workout plans</Link> are built from fixed rules taken from the
            research: train each muscle at least twice a week, aim for around ten hard sets per
            muscle, stop a little short of failure, and eat enough protein. The{" "}
            <Link href="/workouts/plan-finder">plan finder</Link> applies those rules to your goal,
            schedule and equipment. It runs in your browser. Your answers are not sent to us or
            stored on a server.
          </p>

          <h2>Copyright and honesty</h2>
          <p>
            We summarise research in our own words and link to the source. We prefer open-access
            studies, which anyone can read in full. We never copy text from paywalled journals or
            from other summary sites.
          </p>

          <h2>Not medical advice</h2>
          <p>
            Studies describe averages across groups of people. You are not an average. Please talk to
            a doctor before changing medication, diet or training because of anything you read here.
          </p>
        </section>

        <section>
          <h2 className="text-2xl mb-6">Our sources</h2>
          <div className="space-y-8">
            {sources.map((g) => (
              <div key={g.group}>
                <h3 className="text-lg text-ink-soft mb-3">{g.group}</h3>
                <ul className="space-y-3">
                  {g.items.map((s) => (
                    <li key={s.name} className="rounded-2xl border border-line bg-paper p-4">
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-terracotta-deep underline underline-offset-4"
                      >
                        {s.name} ↗
                      </a>
                      <p className="text-base text-ink-soft mt-1">{s.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
