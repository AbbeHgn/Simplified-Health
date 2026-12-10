/**
 * Site-wide settings. Change the address here (or set NEXT_PUBLIC_SITE_URL in
 * the hosting settings) and every canonical link, sitemap entry and social
 * card follows.
 */
export const site: {
  name: string;
  url: string;
  tagline: string;
  description: string;
  /** Public contact address. Leave empty to hide the contact lines. */
  contactEmail: string;
  /** The person who runs the site, shown on the About page. */
  owner: string;
  /** Public code repository. Readers can report a mistake there. */
  repoUrl: string;
  /** Google Search Console verification code, if one has been set. */
  googleSiteVerification: string;
} = {
  name: "Simplified Health",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://simplified-health.vercel.app").replace(/\/$/, ""),
  tagline: "Better health starts with better information.",
  description:
    "Health, fitness, nutrition and longevity research explained in plain English. Every summary shows how strong the evidence is, what the limits are and links to the original study.",
  contactEmail: "",
  owner: "Albin Hagensen",
  repoUrl: "https://github.com/AbbeHgn/Simplified-Health",
  googleSiteVerification: process.env.GOOGLE_SITE_VERIFICATION || "",
};

/** Where a reader can report a mistake in a given page. */
export function reportUrl(pageTitle: string, pagePath: string): string {
  const pageUrl = `${site.url}${pagePath}`;
  if (site.contactEmail) {
    const subject = `Possible inaccuracy: ${pageTitle}`;
    const body = `Page: ${pageUrl}\n\nWhat looks wrong:\n\nSource, if you have one:\n`;
    return `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  const title = `Possible inaccuracy: ${pageTitle}`;
  const body = `**Page:** ${pageUrl}\n\n**What looks wrong:**\n\n**Source, if you have one:**\n`;
  return `${site.repoUrl}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}&labels=correction`;
}

/** Where a reader can send general feedback or an idea. */
export function feedbackUrl(): string {
  if (site.contactEmail) {
    return `mailto:${site.contactEmail}?subject=${encodeURIComponent(`Feedback on ${site.name}`)}`;
  }
  const body = "**What would make the site better?**\n\n";
  return `${site.repoUrl}/issues/new?title=${encodeURIComponent("Feedback: ")}&body=${encodeURIComponent(body)}&labels=feedback`;
}
