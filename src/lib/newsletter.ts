import { evidenceLabel, evidenceOrder, formatDate, type Evidence } from "./article-format";
import type { Article } from "./articles";
import { getTopic } from "@/content/topics";
import { site } from "./site";
import { tools } from "./tools/references";
import type { Week } from "./weekly";

/**
 * One week's roundup as plain data: the same content feeds the weekly page
 * today and an email issue once a newsletter service is connected. No email is
 * sent from anywhere in this code base yet; see docs/newsletter-setup.md.
 */

export type IssueItem = {
  slug: string;
  title: string;
  finding?: string;
  /** The single most useful line from the summary */
  takeaway: string;
  evidence: Evidence;
  rating: string;
  /** Why the rating is what it is, or what the rating means when no reason was recorded */
  caution: string;
  topic?: string;
  url: string;
  /** The original study */
  studyUrl: string;
  journal: string;
  year: number;
};

export type Issue = {
  monday: string;
  sunday: string;
  subject: string;
  /** The study to read if you only read one */
  featured: IssueItem;
  others: IssueItem[];
  tool: { name: string; short: string; url: string };
};

function toItem(a: Article): IssueItem {
  return {
    slug: a.slug,
    title: a.title,
    finding: a.finding,
    takeaway: a.takeaways[0] ?? a.summary,
    evidence: a.evidence,
    rating: evidenceLabel[a.evidence].short,
    caution: a.evidenceReason ?? evidenceLabel[a.evidence].hint,
    topic: getTopic(a.topic)?.name,
    url: `${site.url}/articles/${a.slug}`,
    studyUrl: a.source.doi ? `https://doi.org/${a.source.doi}` : a.source.url,
    journal: a.source.journal,
    year: a.source.year,
  };
}

/**
 * The study to lead with: the best-supported finding of the week, and the
 * newest one when several share a rating. It is a rule, not a judgement call,
 * so the choice can be explained and repeated.
 */
export function pickFeatured(articles: Article[]): Article {
  return [...articles].sort(
    (a, b) =>
      evidenceOrder.indexOf(a.evidence) - evidenceOrder.indexOf(b.evidence) ||
      (a.date < b.date ? 1 : a.date > b.date ? -1 : 0) ||
      a.title.localeCompare(b.title),
  )[0];
}

/** A different calculator each week, in a fixed rotation worked out from the date alone. */
export function toolOfWeek(monday: string) {
  const weekNumber = Math.floor(Date.parse(`${monday}T00:00:00Z`) / (7 * 24 * 3600 * 1000));
  const tool = tools[weekNumber % tools.length];
  return { name: tool.name, short: tool.short, url: `${site.url}/tools/${tool.slug}` };
}

export function buildIssue(week: Week): Issue {
  const featured = pickFeatured(week.articles);
  const count = week.articles.length;
  return {
    monday: week.monday,
    sunday: week.sunday,
    subject: `${featured.title} (and ${count - 1} more ${count - 1 === 1 ? "study" : "studies"} from this week)`.replace(" (and 0 more studies from this week)", ""),
    featured: toItem(featured),
    others: week.articles.filter((a) => a.slug !== featured.slug).map(toItem),
    tool: toolOfWeek(week.monday),
  };
}

/**
 * The issue as a plain-text email. Plain text cannot carry tracking pixels or
 * hidden links, reads well everywhere, and is what an HTML version would have
 * to include as its fallback anyway.
 */
export function renderIssueText(issue: Issue): string {
  const item = (i: IssueItem) =>
    [
      i.title,
      i.finding ?? "",
      "",
      `In short: ${i.takeaway}`,
      `Evidence: ${i.rating}. ${i.caution}`,
      `Read the summary: ${i.url}`,
      `The original study (${i.journal}, ${i.year}): ${i.studyUrl}`,
    ]
      .filter((line, index) => line !== "" || index === 2)
      .join("\n");

  return [
    `${site.name}: the week of ${formatDate(issue.monday)}`,
    "",
    "START HERE",
    item(issue.featured),
    ...(issue.others.length > 0 ? ["", "ALSO THIS WEEK", ...issue.others.flatMap((o) => ["", item(o)])] : []),
    "",
    "A TOOL TO TRY",
    `${issue.tool.name}: ${issue.tool.short}`,
    issue.tool.url,
    "",
    "--",
    "These summaries are written by AI from published research and checked against the study by a second AI pass.",
    "They explain research for general education and are not medical advice.",
    `How we work: ${site.url}/how-we-work`,
  ].join("\n");
}

// ---------- Signing up ----------

export type SignupInput = { email?: unknown; consent?: unknown; /** A field people never see. Only scripts fill it in. */ website?: unknown };
export type SignupCheck = { ok: true; email: string } | { ok: false; reason: "email" | "consent" | "bot"; message: string };

/**
 * The checks a signup must pass before it may be handed to an email service.
 * The service itself still has to send a confirmation email (double opt-in);
 * this only stops obvious mistakes and scripts.
 */
export function validateSignup(input: SignupInput): SignupCheck {
  if (typeof input.website === "string" && input.website.trim() !== "") {
    return { ok: false, reason: "bot", message: "That did not work. Please try again." };
  }
  const email = typeof input.email === "string" ? input.email.trim() : "";
  // One @, something on both sides, a dot in the domain, no spaces, a sane length. The confirmation email is the real test.
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, reason: "email", message: "Enter an email address like name@example.com." };
  }
  if (input.consent !== true) {
    return { ok: false, reason: "consent", message: "Tick the box to confirm you want the weekly email." };
  }
  return { ok: true, email: email.toLowerCase() };
}

/**
 * Whether a newsletter service has been connected. Until it has, the site says
 * so plainly and shows no signup form.
 */
export const newsletterOpen = (): boolean => process.env.NEXT_PUBLIC_NEWSLETTER_OPEN === "true";
