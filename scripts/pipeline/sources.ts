import type { TopicSlug } from "../../src/content/topics";
import { lookbackDays, lookbackDaysByTopic, topicQueries, wantedPubTypes } from "./config";

export type Candidate = {
  topic: TopicSlug;
  pmid: string;
  pmcid?: string;
  doi?: string;
  title: string;
  abstract: string;
  journal: string;
  year: number;
  publishedDate: string;
  pubTypes: string[];
  isOpenAccess: boolean;
  authors: string;
  pubmedUrl: string;
};

const EUROPE_PMC = "https://www.ebi.ac.uk/europepmc/webservices/rest";
const USER_AGENT = "SimplifiedHealthBot/1.0 (research summariser)";

type EuropePmcResult = {
  pmid?: string;
  pmcid?: string;
  doi?: string;
  title?: string;
  abstractText?: string;
  authorString?: string;
  journalInfo?: { journal?: { title?: string }; yearOfPublication?: number };
  firstPublicationDate?: string;
  pubTypeList?: { pubType?: string[] };
  isOpenAccess?: string;
  source?: string;
};

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

async function getJson<T>(url: string): Promise<T> {
  // Europe PMC sometimes answers with a 500 or 503 for a moment. Try a few times before giving up.
  let lastError = "";
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, attempt * 3000));
    const res = await fetch(url, { headers: { "User-Agent": USER_AGENT, Accept: "application/json" } });
    if (res.ok) return (await res.json()) as T;
    lastError = `${res.status} ${res.statusText} for ${url}`;
    if (res.status < 500 && res.status !== 429) break;
  }
  throw new Error(lastError);
}

/**
 * Search Europe PMC for recent human studies on a topic.
 * Only MEDLINE-indexed records with an abstract, published in the last `lookbackDays`.
 */
export async function searchTopic(topic: TopicSlug, pageSize = 25): Promise<Candidate[]> {
  const to = new Date();
  const days = lookbackDaysByTopic[topic] ?? lookbackDays;
  const from = new Date(to.getTime() - days * 24 * 60 * 60 * 1000);
  const pubTypeClause = wantedPubTypes.map((t) => `PUB_TYPE:"${t}"`).join(" OR ");
  const query = [
    topicQueries[topic],
    `(${pubTypeClause})`,
    `FIRST_PDATE:[${isoDate(from)} TO ${isoDate(to)}]`,
    "SRC:MED",
    "HAS_ABSTRACT:y",
    "LANG:eng",
  ].join(" AND ");

  const url =
    `${EUROPE_PMC}/search?query=${encodeURIComponent(query)}` +
    `&format=json&resultType=core&pageSize=${pageSize}&sort=${encodeURIComponent("P_PDATE_D desc")}`;

  const data = await getJson<{ resultList?: { result?: EuropePmcResult[] } }>(url);
  const results = data.resultList?.result ?? [];

  return results
    .filter((r) => r.pmid && r.title && r.abstractText)
    .map((r) => ({
      topic,
      pmid: r.pmid!,
      pmcid: r.pmcid,
      doi: r.doi,
      title: r.title!.replace(/\.$/, ""),
      abstract: r.abstractText!,
      journal: r.journalInfo?.journal?.title ?? "Unknown journal",
      year: r.journalInfo?.yearOfPublication ?? new Date(r.firstPublicationDate ?? "").getFullYear(),
      publishedDate: r.firstPublicationDate ?? isoDate(to),
      pubTypes: r.pubTypeList?.pubType ?? [],
      isOpenAccess: r.isOpenAccess === "Y",
      authors: r.authorString ?? "",
      pubmedUrl: `https://pubmed.ncbi.nlm.nih.gov/${r.pmid}/`,
    }));
}

/** Look up one study by its PubMed id. Used to re-check summaries already on the site. */
export async function fetchByPmid(
  pmid: string,
): Promise<{ title: string; journal: string; year: number; abstract: string; pmcid?: string; isOpenAccess: boolean } | null> {
  const url =
    `${EUROPE_PMC}/search?query=${encodeURIComponent(`EXT_ID:${pmid} AND SRC:MED`)}` +
    `&format=json&resultType=core&pageSize=1`;
  const data = await getJson<{ resultList?: { result?: EuropePmcResult[] } }>(url);
  const r = data.resultList?.result?.[0];
  if (!r?.title || !r.abstractText) return null;
  return {
    title: r.title.replace(/\.$/, ""),
    journal: r.journalInfo?.journal?.title ?? "Unknown journal",
    year: r.journalInfo?.yearOfPublication ?? 0,
    abstract: r.abstractText,
    pmcid: r.pmcid,
    isOpenAccess: r.isOpenAccess === "Y",
  };
}

/**
 * For open-access papers, fetch the full text from Europe PMC and reduce it to
 * plain text. Returns null when no full text is available.
 */
export async function fetchOpenAccessFullText(pmcid: string, maxChars = 40000): Promise<string | null> {
  const url = `${EUROPE_PMC}/${pmcid}/fullTextXML`;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return null;
  const xml = await res.text();
  if (!xml.includes("<body")) return null;

  // Keep the body only (drop references, front matter), then strip tags.
  const body = xml.split(/<body[^>]*>/)[1]?.split("</body>")[0] ?? "";
  const text = body
    .replace(/<xref[^>]*>[\s\S]*?<\/xref>/g, "")
    .replace(/<table-wrap[\s\S]*?<\/table-wrap>/g, "")
    .replace(/<fig[\s\S]*?<\/fig>/g, "")
    .replace(/<title>/g, "\n## ")
    .replace(/<\/title>/g, "\n")
    .replace(/<\/p>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (text.length < 1000) return null;
  return text.length > maxChars ? text.slice(0, maxChars) + "\n\n[Full text truncated]" : text;
}
