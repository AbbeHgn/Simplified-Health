import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Who runs Simplified Health, why it exists, how each summary is laid out and where the studies come from.",
  path: "/about",
});

const sources: { group: string; intro: string; items: { name: string; url: string; note: string }[] }[] = [
  {
    group: "Where new studies come from",
    intro: "Every summary starts from a record in these two libraries.",
    items: [
      {
        name: "PubMed",
        url: "https://pubmed.ncbi.nlm.nih.gov/",
        note: "The main database of medical and life-science research, run by the US National Library of Medicine. Over 40 million citations.",
      },
      {
        name: "Europe PMC",
        url: "https://europepmc.org/",
        note: "A free library that includes everything in PubMed plus the text of open-access papers, which lets us read more than the abstract when a paper is free to read.",
      },
    ],
  },
  {
    group: "Journals that get a little extra weight",
    intro:
      "A study from any journal in PubMed can be chosen. A short list of established journals, including these four, gets a small preference when studies are ranked.",
    items: [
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
    group: "Further reading",
    intro: "Good places to read more. We do not use them to write or check the summaries.",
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
    <>
      <PageHeader
        trail={[{ name: "About", href: "/about" }]}
        eyebrow="About"
        title="Health research you can read in minutes"
        lead="Good health research exists. Most of it is locked behind long words, paywalls and statistics. This site reads it and tells you what it says, in the words you would use with a friend, and shows you how far to trust it."
      />

      <div className="container-page py-10 md:py-14">
        <section aria-labelledby="founder-h" className="mb-14 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="max-w-[46rem]">
            <p className="eyebrow mb-3">Who is behind this</p>
            <h2 id="founder-h" className="mb-4 text-3xl">
              Built by one person who got tired of 30-minute videos
            </h2>
            <div className="space-y-4 text-lg text-ink-soft">
              <p>
                Hi, I&apos;m {site.owner}. I have trained since I was 16, and I care about longevity, muscle growth and
                staying healthy in general.
              </p>
              <p>
                I built this site because I was tired of watching 30-minute videos to understand one new idea about
                training. I would rather read what the research found, in a few minutes, and get on with my day. If
                that sounds like you, this site is for you too.
              </p>
              <p>
                I am not a doctor or a scientist. That is exactly why every summary links to the original study,
                shows how strong the evidence is and shows how it was checked.
                {site.contactEmail && (
                  <>
                    {" "}
                    You can reach me at{" "}
                    <a href={`mailto:${site.contactEmail}`} className="link">
                      {site.contactEmail}
                    </a>
                    .
                  </>
                )}
              </p>
            </div>
          </div>
          <aside className="card self-start p-6">
            <h3 className="mb-3 text-[1.15rem]">Plainly stated</h3>
            <ul className="space-y-3 text-[0.97rem] text-ink-soft">
              {[
                "The summaries are written and checked by AI, and say so.",
                "No summary is labelled human reviewed unless a named person read it against the study.",
                "The site has no medical or scientific reviewer today.",
                "No advertising, sponsors or affiliate links.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-link" />
                  {t}
                </li>
              ))}
            </ul>
            <Link href="/how-we-work" className="btn btn-secondary mt-5 w-full">
              Read the methodology
            </Link>
          </aside>
        </section>

        <div className="grid gap-12 border-t border-line pt-12 lg:grid-cols-2">
          <section className="prose-cozy">
            <h2 className="!mt-0">How each summary is laid out</h2>
            <p>Every summary follows the same shape, so you always know where to look:</p>
            <ul>
              <li>
                <strong>A question and a finding.</strong> The headline is the question. The line under it says
                what this one study found.
              </li>
              <li>
                <strong>The short version.</strong> Two to four takeaways.
              </li>
              <li>
                <strong>The evidence rating.</strong> One of five ratings, with the reason.
              </li>
              <li>
                <strong>What was done and found.</strong> Who took part, for how long, and the actual result with
                real numbers where they help.
              </li>
              <li>
                <strong>What it means, and for whom.</strong> Practical, careful, no hype.
              </li>
              <li>
                <strong>Limits and the original study.</strong> What the study cannot tell us, and a link to the
                paper itself.
              </li>
            </ul>
            <p>
              Difficult words are explained beside the text and in the <Link href="/glossary">glossary</Link>. The
              full process, including how ratings are given and how mistakes are fixed, is in the{" "}
              <Link href="/how-we-work">editorial methodology</Link>.
            </p>

            <h2>Copyright and honesty</h2>
            <p>
              We summarise research in our own words and link to the source. We prefer open-access studies, which
              anyone can read in full. We never copy text from paywalled journals or from other summary sites.
            </p>

            <h2>Not medical advice</h2>
            <p>
              Studies describe averages across groups of people. You are not an average. Please talk to a doctor
              before changing medication, diet or training because of anything you read here.
            </p>
          </section>

          <section aria-labelledby="sources-h">
            <h2 id="sources-h" className="mb-6 text-2xl">
              Our sources
            </h2>
            <div className="space-y-8">
              {sources.map((g) => (
                <div key={g.group}>
                  <h3 className="eyebrow mb-2">{g.group}</h3>
                  <p className="mb-3 text-[0.97rem] text-ink-soft">{g.intro}</p>
                  <ul className="space-y-3">
                    {g.items.map((s) => (
                      <li key={s.name} className="card p-4">
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="link inline-flex items-center gap-1"
                        >
                          {s.name}
                          <ArrowUpRight aria-hidden className="h-4 w-4" />
                        </a>
                        <p className="mt-1 text-[0.97rem] text-ink-soft">{s.note}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
