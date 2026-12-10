import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { sans, serif } from "./fonts";
import { site } from "@/lib/site";
import { getActiveTopics } from "@/lib/articles";
import { getPublishedConsensus, getPublishedMyths } from "@/lib/evidence-pages";
import SiteHeader, { SiteHeaderFallback, type HeaderTopic } from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import JsonLd from "@/components/JsonLd";

const title = `${site.name}: health research in plain English`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: {
    types: { "application/rss+xml": [{ url: "/feed.xml", title: `${site.name}: new summaries` }] },
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title,
    description: site.description,
    locale: "en_GB",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  // Set GOOGLE_SITE_VERIFICATION in the hosting settings to verify the site in Search Console.
  verification: site.googleSiteVerification ? { google: site.googleSiteVerification } : undefined,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1814" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const topics: HeaderTopic[] = getActiveTopics().map((t) => ({
    slug: t.slug,
    name: t.name,
    icon: t.icon,
    count: t.count,
  }));

  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${site.url}/#website`,
                url: site.url,
                name: site.name,
                description: site.description,
                inLanguage: "en",
                publisher: { "@id": `${site.url}/#organization` },
              },
              {
                "@type": "Organization",
                "@id": `${site.url}/#organization`,
                name: site.name,
                url: site.url,
                logo: `${site.url}/icon.svg`,
                founder: { "@type": "Person", name: site.owner },
                publishingPrinciples: `${site.url}/how-we-work`,
                correctionsPolicy: `${site.url}/how-we-work#corrections`,
              },
            ],
          }}
        />
        <a
          href="#main"
          className="btn btn-primary sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50"
        >
          Skip to the content
        </a>

        <Suspense fallback={<SiteHeaderFallback />}>
          <SiteHeader topics={topics} />
        </Suspense>

        <main id="main" className="flex-1">
          {children}
        </main>

        <SiteFooter
          topics={topics}
          consensus={getPublishedConsensus().length > 0}
          myths={getPublishedMyths().length > 0}
        />
      </body>
    </html>
  );
}
