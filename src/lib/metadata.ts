import type { Metadata } from "next";
import { site } from "./site";

/** The preview picture used when any page is shared. Drawn by app/opengraph-image.tsx. */
const shareImage = { url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name}: ${site.tagline}` };

/** Search results show about 160 characters, so a longer description ends at a whole word before that. */
function clip(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.]+$/, "")}…`;
}

/**
 * Title, description, canonical address and social-sharing tags for one page,
 * kept in step. Without this a page that only set a title would be shared
 * with the home page's title and address.
 */
export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
  article,
}: {
  title: string;
  description: string;
  /** Address of the page on this site, starting with a slash */
  path: string;
  /** Keep the page out of search results */
  noindex?: boolean;
  /** Set for a research summary */
  article?: { published: string; modified: string; section?: string };
}): Metadata {
  return {
    title,
    description: clip(description),
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      siteName: site.name,
      locale: "en_GB",
      title,
      description,
      url: path,
      images: [shareImage],
      ...(article
        ? { type: "article", publishedTime: article.published, modifiedTime: article.modified, section: article.section }
        : { type: "website" }),
    },
    twitter: { card: "summary_large_image", title, description, images: [shareImage] },
  };
}
