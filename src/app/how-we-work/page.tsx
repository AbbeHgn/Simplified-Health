import type { Metadata } from "next";
import Link from "next/link";
import ProsePage from "@/components/Prose";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "How we work",
  description:
    "How studies are chosen, how AI writes and checks each summary, what the labels mean, how we fix mistakes and who pays for the site.",
  alternates: { canonical: "/how-we-work" },
};

export default function HowWeWorkPage() {
  return (
    <ProsePage
      title="How we work"
      intro="You should not have to take a health website on trust. This page explains exactly how a study ends up here, who and what checks it, and what we do when we get something wrong."
    >
      <h2>1. How a study is chosen</h2>
      <p>
        Every morning a program searches <a href="https://europepmc.org/">Europe PMC</a>, a public
        library that includes everything in PubMed, for studies published in the last two weeks on
        our topics. It only keeps the most reliable kinds of study: randomised controlled trials,
        systematic reviews and meta-analyses. It drops animal and cell studies, study plans,
        opinion pieces and research about treating specific diseases. From what is left it prefers
        open-access papers, which anyone can read in full, and well-regarded journals.
      </p>
      <p>At most two new summaries are published a day. We would rather be slow than sloppy.</p>

      <h2>2. How a summary is written</h2>
      <p>
        An AI model (Claude, made by Anthropic) reads the study, in full when it is open access and
        otherwise from the published abstract, and writes the summary under fixed rules: use only
        what the paper says, never invent a number, explain relative and absolute risk, say plainly
        when a study found nothing, and give no medical advice. It may also decide a study cannot be
        explained honestly to a general reader. Those are skipped.
      </p>

      <h2>3. How it is checked</h2>
      <p>
        A second, separate AI pass then acts as a fact-checker. It starts from the study, not from
        the writer&apos;s reasoning, lists every number and claim in the summary and looks each one up
        in the source. It also checks that the evidence rating fits the kind of study.
      </p>
      <ul>
        <li>If everything is supported, the summary is published.</li>
        <li>If something is off, the summary is rewritten with the problems listed, then checked again.</li>
        <li>If it still has a serious problem, it is not published.</li>
      </ul>
      <p>
        An AI check catches many errors, but it is not the same as an expert reading. That is why
        every summary shows three labels at the bottom: that it was written by AI, whether it passed
        the accuracy check, and whether a person has read it against the study. Summaries are
        published once they pass the AI check, and the last label changes when {site.owner} has read
        the summary against the study.
      </p>

      <h2>4. What the evidence ratings mean</h2>
      <ul>
        <li>
          <strong>Strong:</strong> large randomised trials, or a meta-analysis of many good studies,
          pointing the same way.
        </li>
        <li>
          <strong>Moderate:</strong> good studies, but fewer of them, or mostly observational.
        </li>
        <li>
          <strong>Early:</strong> a small or single study. Interesting, not settled.
        </li>
        <li>
          <strong>Mixed:</strong> studies disagree, or a big trial didn&apos;t confirm earlier hopes.
        </li>
      </ul>
      <p>
        A rating describes the study, not how exciting the result is. Unfamiliar words are explained
        in the <Link href="/glossary">glossary</Link>.
      </p>

      <h2>5. How the workout plans are made</h2>
      <p>
        The <Link href="/workouts">workout plans</Link> are not written by AI on the spot. They come
        from fixed rules taken from the research: train each muscle at least twice a week, aim for
        around ten hard sets per muscle, stop a little short of failure and eat enough protein. Each
        plan lists the studies behind it. The plans are general guidance for healthy adults. They
        have not been reviewed by a doctor or physiotherapist and they cannot know your history.
      </p>

      <h2>6. About the videos</h2>
      <p>
        Topic pages suggest a few videos from public health bodies, universities and TED. We pick
        them by hand and play them through YouTube&apos;s own player, so they stay the work of the
        people who made them. They have not been through the accuracy check that our summaries
        get, so see them as a friendly introduction.
      </p>

      <h2 id="corrections">7. When we get something wrong</h2>
      <p>
        We will make mistakes. When one is found, we fix the summary and add a dated note at the
        bottom saying what changed. We do not quietly rewrite. If a summary turns out to be
        misleading as a whole, we take it down and say so.
      </p>
      {site.contactEmail ? (
        <p>
          Seen an error? Write to <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> with
          a link to the page and what you think is wrong. A source helps.
        </p>
      ) : (
        <p>
          Every summary links to the original study so that you can check our reading against it.
        </p>
      )}

      <h2>8. Who pays for this</h2>
      <p>
        Nobody. {site.name} is an independent project run by {site.owner} (
        <Link href="/about">more about the site</Link>). It has no advertisers, no sponsors and no
        affiliate links, and no company can pay to have a study or product featured. If that ever
        changes, this page will say so first.
      </p>

      <h2>9. What this site is not</h2>
      <p>
        It is not medical advice, and it does not replace a doctor, dietitian or physiotherapist.
        Studies describe averages across groups of people. Please talk to a professional before
        changing medication, diet or training because of something you read here.
      </p>
    </ProsePage>
  );
}
