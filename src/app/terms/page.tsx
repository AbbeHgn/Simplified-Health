import type { Metadata } from "next";
import Link from "next/link";
import ProsePage from "@/components/Prose";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Terms of use",
  description: "The plain-language rules for using this site: information, not medical advice.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <ProsePage
      title="Terms of use"
      path="/terms"
      intro="Plain rules for using this site. By reading it, you agree to them."
      updated="7 December 2026"
    >
      <h2>Information, not medical advice</h2>
      <p>
        {site.name} explains published research in everyday language. It is general information
        for education. It is not medical, nutritional or training advice for you personally, and it
        does not create a doctor-patient or coach-client relationship. Always talk to a qualified
        professional about your own health, and never ignore or delay professional advice because of
        something you read here. In an emergency, call your local emergency number.
      </p>

      <h2>Workout plans</h2>
      <p>
        The workout plans and the plan finder give general guidance for healthy adults. They cannot
        take your injuries, conditions or medication into account. Exercise carries a risk of
        injury. You are responsible for deciding whether a plan suits you and for training safely.
        Check with a doctor or physiotherapist first if you are pregnant, have a medical condition
        or have not exercised for a long time.
      </p>

      <h2>Accuracy</h2>
      <p>
        We work hard to get things right, and <Link href="/how-we-work">this page explains how</Link>
        . But summaries are written and checked by AI, research changes, and mistakes happen. The
        site is provided as it is, without guarantees, and to the extent the law allows we are not
        liable for loss or harm that results from relying on it. The original study, linked from
        every summary, is always the authority.
      </p>

      <h2>Copyright</h2>
      <p>
        The summaries, plans and design are our own work. You are welcome to quote short passages
        and link to any page. Please don&apos;t republish whole summaries without asking. The studies
        we describe belong to their authors and publishers. We describe them in our own words and
        link to them, and we don&apos;t reproduce their text.
      </p>

      <h2>Links</h2>
      <p>We link to other websites for reference. We are not responsible for what they contain.</p>

      <h2>Changes</h2>
      <p>These terms may be updated. The date at the top shows the latest version.</p>
    </ProsePage>
  );
}
