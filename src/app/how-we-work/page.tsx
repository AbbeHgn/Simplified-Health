import type { Metadata } from "next";
import Link from "next/link";
import { CircleCheck, CircleDashed, Flag } from "lucide-react";
import { getAllArticles } from "@/lib/articles";
import { evidenceLabel, evidenceOrder, ratingFactors } from "@/lib/article-format";
import { stageLabel } from "@/lib/editorial";
import { reportUrl, site } from "@/lib/site";
import EvidenceBadge from "@/components/EvidenceBadge";
import PageHeader from "@/components/PageHeader";
import { TableOfContentsDesktop, TableOfContentsMobile } from "@/components/TableOfContents";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Editorial methodology",
  description:
    "How studies are selected, how each summary is written by AI and checked, what the five evidence ratings mean, what AI cannot do, and how corrections work.",
  path: "/how-we-work",
});

const toc = [
  { id: "selection", text: "1. How studies are selected" },
  { id: "evaluation", text: "2. How a study is weighed" },
  { id: "ratings", text: "3. The five evidence ratings" },
  { id: "writing", text: "4. How a summary is written" },
  { id: "accuracy", text: "5. How accuracy is checked" },
  { id: "review-states", text: "6. Review states" },
  { id: "dates", text: "7. The dates on a summary" },
  { id: "ai-limits", text: "8. What AI cannot do" },
  { id: "corrections", text: "9. Corrections" },
  { id: "independence", text: "10. Funding and conflicts" },
  { id: "tools", text: "11. Workout plans and videos" },
  { id: "report", text: "12. Report an inaccuracy" },
];

export default function MethodologyPage() {
  const articles = getAllArticles();
  const total = articles.length;
  const aiChecked = articles.filter((a) => a.accuracyCheck).length;
  const humanReviewed = articles.filter((a) => a.reviewed).length;
  const expertReviewed = articles.filter((a) => a.expertReviewed).length;
  const corrected = articles.filter((a) => a.corrections.length > 0).length;
  const report = reportUrl("Editorial methodology", "/how-we-work");

  return (
    <>
      <PageHeader
        trail={[{ name: "Editorial methodology", href: "/how-we-work" }]}
        eyebrow="Methodology"
        title="How we choose, write, check and correct"
        lead="You should not have to take a health website on trust. This page sets out exactly how a study ends up here, who and what checks it, what the labels mean and what we do when we get something wrong."
      />

      <div className="container-page grid gap-10 py-10 md:py-14 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-14">
        <div className="min-w-0 space-y-8">
          <TableOfContentsMobile items={toc} />

          <section aria-label="Where things stand" className="card max-w-[46rem] p-6">
            <h2 className="mb-1 text-[1.25rem]">Where things stand today</h2>
            <p className="mb-4 text-[0.95rem] text-ink-soft">
              Counted from the summaries on the site when this page was built.
            </p>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
              {[
                { n: total, label: "summaries published" },
                { n: aiChecked, label: "with a passed AI accuracy check" },
                { n: humanReviewed, label: "read against the study by a person" },
                { n: expertReviewed, label: "reviewed by a qualified expert" },
              ].map((x) => (
                <div key={x.label} className="flex flex-col-reverse">
                  <dt className="text-[0.9rem] text-ink-soft">{x.label}</dt>
                  <dd className="font-serif text-3xl font-semibold text-ink">{x.n}</dd>
                </div>
              ))}
            </dl>
          </section>

          <div className="prose-cozy">
            <h2 id="selection">1. How studies are selected</h2>
            <p>
              A program searches <a href="https://europepmc.org/">Europe PMC</a>, a public research library that
              includes everything in PubMed, for studies on our topics published in the last two weeks (45 days for
              longevity, where good studies are rarer). The search runs at most once a day, and a day is sometimes
              missed.
            </p>
            <ul>
              <li>
                <strong>Kept:</strong> randomised controlled trials, systematic reviews and meta-analyses, in people,
                with a published abstract, in English.
              </li>
              <li>
                <strong>Dropped:</strong> animal and cell studies, study plans (protocols), case reports, opinion
                pieces, corrections, and research about treating a specific disease or about medicines. This site
                is about everyday health, not treatment.
              </li>
              <li>
                <strong>Preferred:</strong> open-access papers, which anyone can read in full, and established
                journals in the field. Topics with few summaries are filled first.
              </li>
            </ul>
            <p>
              The daily run publishes at most one summary. The writing model can also decide that a study cannot be
              explained honestly to a general reader, and those are skipped. We do not publish a study because its
              result is exciting, and a study that found nothing is as welcome as one that found something.
            </p>
            <p>
              This is a filter, not a full survey of the research. A summary here tells you what one paper found. It
              is not a review of everything known on the question.
            </p>

            <h2 id="evaluation">2. How a study is weighed</h2>
            <p>
              The type of study matters, but it is never the whole story. A meta-analysis of weak studies is weak. A
              rating weighs nine things together:
            </p>
            <ul>
              {ratingFactors.map((f) => (
                <li key={f.name}>
                  <strong>{f.name}.</strong> {f.question}
                </li>
              ))}
            </ul>
            <p>Two distinctions run through every summary:</p>
            <ul>
              <li>
                <strong>A link is not a cause.</strong> Studies that only observe people can show that two things go
                together, not that one causes the other. For those we write &ldquo;was linked to&rdquo;, never
                &ldquo;causes&rdquo; or &ldquo;prevents&rdquo;.
              </li>
              <li>
                <strong>Statistically significant is not the same as important.</strong> A result can be unlikely to
                be chance and still be too small to matter in daily life. Where the paper gives the size of an
                effect, we give it, in real terms where we can.
              </li>
            </ul>

            <h2 id="ratings">3. The five evidence ratings</h2>
            <p>
              Every summary carries one of five ratings, and says why it got it. The rating describes how much
              weight the finding can bear, not how exciting it is.
            </p>
          </div>

          <ul className="max-w-[46rem] space-y-3">
            {evidenceOrder.map((e) => (
              <li key={e} className="card p-5">
                <div className="mb-2">
                  <EvidenceBadge evidence={e} size="md" />
                </div>
                <p className="mb-1 text-ink">{evidenceLabel[e].hint}</p>
                <p className="text-[0.97rem] text-ink-soft">
                  <span className="font-semibold text-ink">When we give it:</span> {evidenceLabel[e].criteria}
                </p>
              </li>
            ))}
          </ul>

          <div className="prose-cozy">
            <p>
              Extra rules keep ratings from drifting upward. One trial on its own is at most moderate. If the
              authors grade their own certainty as low or very low, the rating cannot be higher than limited, or
              mixed when results conflict. Summaries written before 9 December 2026 used &ldquo;Early&rdquo; for what
              is now called &ldquo;Limited&rdquo;. They explain their rating in a section of the text.
            </p>

            <h2 id="writing">4. How a summary is written</h2>
            <p>
              The summaries are written by an AI model (Claude, made by Anthropic), not by a person. It reads the
              text of the paper when the paper is open access, and otherwise the published abstract only, and
              writes under fixed rules:
            </p>
            <ul>
              <li>Use only what the paper says. Never invent a number or fill a gap from memory.</li>
              <li>Write in our own words. Nothing is copied from the paper.</li>
              <li>The headline is a question. A line below says what this one study found.</li>
              <li>Give absolute effects and the plausible range where the paper reports them.</li>
              <li>
                Explain every number so that a reader who knows no statistics can follow it: the finding in words
                first, then the number, then what it means. This rule was added on 10 December 2026, and summaries
                written before then may not follow it yet.
              </li>
              <li>Say plainly when a study found nothing, or when the evidence is weak.</li>
              <li>Give no medical advice.</li>
            </ul>
            <p>
              Each summary records the facts of the study: who took part, how many, for how long, who paid for it
              and what conflicts of interest the authors declared. When the text we read does not state one of
              these, the summary says so. It is never guessed. Each summary also shows what was read: the text of
              the paper, the first part of a very long paper, or the abstract only.
            </p>

            <h3 id="charts">Charts</h3>
            <p>
              Some summaries have a chart under the heading &quot;The key numbers&quot;. A chart only shows numbers
              the study itself reported, copied digit for digit. We do not estimate, round again, read values off a
              figure or work out numbers of our own. Every number in a chart must also be stated in the text of
              the summary, which is the text the accuracy check goes through, and our build refuses a chart where
              that is not the case. A range is drawn when the study reports one. Each chart says who the numbers
              describe, comes with the same information as a sentence and as a table, and links to the study.
              Most summaries have no chart, because most results are not a handful of numbers that can fairly be
              set side by side.
            </p>

            <h2 id="accuracy">5. How accuracy is checked</h2>
            <p>
              A second, separate AI pass then acts as a fact-checker. It starts from the study, not from the
              writer&apos;s reasoning. It lists every number, group size, duration, effect and statement about cause
              in the summary and looks each one up in the source. It also checks that the rating and its reason fit
              the rules above.
            </p>
            <ul>
              <li>If everything is supported, the summary is published.</li>
              <li>If something is off, the summary is rewritten with the problems listed, then checked again.</li>
              <li>If it still has a serious problem, it is not published.</li>
            </ul>
            <p>
              A summary can pass with small remarks, such as loose rounding, that would not mislead a reader. The
              number of claims checked and the date are shown on each summary.
            </p>

            <h2 id="review-states">6. Review states</h2>
            <p>
              A summary&apos;s state is worked out from facts recorded with it: whether a check passed and on what
              date, and whether a named person has read it. It cannot be typed in as a label. A summary is never
              shown as human reviewed or expert reviewed unless a real person did that review.
            </p>
          </div>

          <div
            role="region"
            aria-label="Review states"
            tabIndex={0}
            className="max-w-[46rem] overflow-x-auto rounded-xl border border-line bg-surface"
          >
            <table className="w-full min-w-[34rem] border-collapse text-left text-[0.97rem]">
              <caption className="sr-only">The states a summary can be in, and what each means</caption>
              <thead>
                <tr className="border-b border-line bg-sunk text-ink">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    State
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    What it means
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    In use
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line text-ink-soft">
                {[
                  { name: stageLabel.draft.label, text: stageLabel.draft.description, used: true },
                  {
                    name: "AI-assisted review",
                    text: "Written by AI and passed the independent AI accuracy check. Every new summary must reach this before it is published.",
                    used: true,
                  },
                  {
                    name: stageLabel["human-review-pending"].label,
                    text: "Published, but no person has read it against the study yet. Every summary shows this until someone has.",
                    used: true,
                  },
                  {
                    name: stageLabel["human-reviewed"].label,
                    text: `A named person has read the summary against the study, with the date. So far: ${humanReviewed} of ${total}.`,
                    used: humanReviewed > 0,
                  },
                  {
                    name: stageLabel["expert-reviewed"].label,
                    text: "A person with relevant professional training has reviewed it, named with their qualification. No summary has had this, and the site has no expert reviewer today.",
                    used: expertReviewed > 0,
                  },
                  { name: "Published", text: "Live on the site. Its other states are shown beside it.", used: true },
                  {
                    name: stageLabel["correction-required"].label,
                    text: "A problem has been reported and confirmed. A notice is shown on the summary until it is fixed.",
                    used: true,
                  },
                  {
                    name: "Updated",
                    text: `The text has changed since it was first published. The date and reason are in its revision history. So far: ${corrected} of ${total}.`,
                    used: true,
                  },
                ].map((row) => (
                  <tr key={row.name}>
                    <th scope="row" className="whitespace-nowrap px-4 py-3 align-top font-semibold text-ink">
                      {row.name}
                    </th>
                    <td className="px-4 py-3 align-top">{row.text}</td>
                    <td className="px-4 py-3 align-top">
                      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                        {row.used ? (
                          <CircleCheck aria-hidden className="h-4 w-4 text-link" />
                        ) : (
                          <CircleDashed aria-hidden className="h-4 w-4 text-ink-faint" />
                        )}
                        {row.used ? "Yes" : "Not yet"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="prose-cozy">
            <h2 id="dates">7. The dates on a summary</h2>
            <p>A study can be years older than our summary of it, so each summary shows four separate dates:</p>
            <ul>
              <li>
                <strong>Study published:</strong> when the paper first appeared, from the library record.
              </li>
              <li>
                <strong>Summary published:</strong> when our summary first went live.
              </li>
              <li>
                <strong>Last updated:</strong> the last time the text of the summary changed.
              </li>
              <li>
                <strong>Last verified:</strong> the last time the summary was checked against the study, by the AI
                check or by a person.
              </li>
            </ul>

            <h2 id="ai-limits">8. What AI cannot do</h2>
            <p>An AI check catches many errors. It is not the same as an expert reading. Please keep in mind:</p>
            <ul>
              <li>
                Both the writer and the checker are AI models. They can make the same mistake, and they can read a
                paper in a way a specialist would not.
              </li>
              <li>
                When a paper is not open access, both work from the abstract only. An abstract leaves out methods,
                limits and often funding, so those summaries are more cautious and less detailed.
              </li>
              <li>
                Even for an open-access paper, neither sees the figures, only their captions. Tables are read as
                plain rows of text, and a table that is published as a picture cannot be read at all. A very long
                paper is cut off after about 100,000 characters. Summaries written before 10 December 2026 were
                written without the tables and from the first 40,000 characters. Each summary says under
                &ldquo;What we read&rdquo; which of these applies to it.
              </li>
              <li>
                The checker confirms that the summary matches the paper. It cannot tell whether the paper itself is
                wrong, has been disputed since, or has been retracted after we published.
              </li>
              <li>
                The summaries do not know you. They cannot weigh your health, medicines or history.
              </li>
              <li>
                {site.owner}, who runs the site, is not a doctor or a scientist. A human review here means a careful
                reading against the study by a layperson, and is labelled as such. It is not an expert review.
              </li>
            </ul>

            <h2 id="corrections">9. Corrections and revision history</h2>
            <p>
              We will make mistakes. When one is found, we fix the summary and add a dated note saying what changed.
              We do not quietly rewrite. Every summary has a revision history at the bottom that lists the day it was
              first published and every change since. If a summary turns out to be misleading as a whole, we take it
              down and say so.
            </p>
            <p>
              The checker is also run again over summaries already on the site. On 7 December 2026 it was run over
              the ten summaries published before the accuracy check existed. None passed: seven had problems and
              three could not be checked that day. Nine were then rewritten, passed, and carry a note. One had its
              flagged points fixed separately and does not have a passed check on record yet, which its page shows.
            </p>
            <p>
              On 9 December 2026 an audit of the site found that nine of those early summaries showed a publication
              date from before the site went live. The dates were corrected to the real one, 7 December 2026, and
              each of those pages carries a note.
            </p>

            <h2 id="independence">10. Funding and conflicts of interest</h2>
            <p>
              {site.name} is an independent project run by {site.owner} (<Link href="/about">about the site</Link>).
              It has no advertisers, no sponsors, no affiliate links and no paid placements, and nobody can pay to
              have a study or product featured. The one running cost, the AI model that writes and checks the
              summaries, is paid by the owner. If any of this changes, this page will say so first.
            </p>
            <p>
              For the studies themselves, new summaries record who funded the research and what conflicts the
              authors declared, when the text we read states them.
            </p>

            <h2 id="tools">11. Workout plans and videos</h2>
            <p>
              The <Link href="/workouts">workout plans</Link> are not written by AI on the spot. They come from
              fixed rules. The main ones, such as how often to train a muscle and how much protein to aim for,
              follow published research, and each plan lists those studies. The rest, such as which exercises are
              chosen and how to add weight, follows common coaching practice and not one particular study. The
              plans are general guidance for healthy adults. They have not been reviewed by a doctor or physiotherapist and they
              cannot know your history.
            </p>
            <p>
              Topic pages suggest a few videos from public health bodies and TED. We pick them by hand
              and play them through YouTube&apos;s own player, so they stay the work of the people who made them.
              They have not been through our accuracy check.
            </p>

            <h2 id="report">12. Report an inaccuracy</h2>
            <p>
              Every summary has a &ldquo;Report an inaccuracy&rdquo; button and links to the original study, so you
              can check our reading against it. A good report names the page, the sentence that looks wrong and, if
              you have one, a source.
            </p>
          </div>

          <div className="card flex max-w-[46rem] flex-wrap items-center gap-x-6 gap-y-4 p-6">
            <div className="mr-auto max-w-md">
              <p className="mb-1 font-semibold text-ink">Seen something that looks wrong?</p>
              <p className="text-[0.97rem] text-ink-soft">
                {site.contactEmail
                  ? `Write to ${site.contactEmail}.`
                  : "Reports go to the site's public issue list on GitHub, where anyone can see them and what was done. You need a free GitHub account."}
              </p>
            </div>
            <a href={report} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              <Flag aria-hidden className="h-4 w-4" />
              Report an inaccuracy
            </a>
          </div>

          <p className="max-w-[46rem] border-t border-line pt-6 text-[0.92rem] text-ink-faint">
            Nothing on this site is medical advice, and it does not replace a doctor, dietitian or physiotherapist.
            Studies describe averages across groups of people. Please talk to a professional before changing
            medication, diet or training because of something you read here.
          </p>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <TableOfContentsDesktop items={toc} />
        </aside>
      </div>
    </>
  );
}
