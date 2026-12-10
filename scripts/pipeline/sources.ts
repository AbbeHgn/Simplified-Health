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
export async function fetchByPmid(pmid: string): Promise<{
  title: string;
  journal: string;
  year: number;
  abstract: string;
  pmcid?: string;
  doi?: string;
  publishedDate?: string;
  authors?: string;
  isOpenAccess: boolean;
} | null> {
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
    doi: r.doi,
    publishedDate: r.firstPublicationDate,
    authors: r.authorString,
    isOpenAccess: r.isOpenAccess === "Y",
  };
}

function codePoint(n: number): string {
  // Thin, hair and non-breaking spaces read better as a plain space.
  if (n === 0xa0 || (n >= 0x2000 && n <= 0x200a) || n === 0x202f) return " ";
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
}

/** The text inside the first `<tag>` of a fragment, with any tags inside it removed. */
function inner(xml: string, tag: string): string {
  const m = xml.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`));
  return m ? m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";
}

/** One table may not crowd out the rest of the paper. */
const MAX_TABLE_CHARS = 12_000;

/**
 * A table as plain rows, cells divided by " | ", so numbers that a paper only
 * gives in its tables can be read. A table that is a picture cannot be read,
 * and says so.
 */
function tableToText(wrap: string): string {
  const label = inner(wrap, "label") || "Table";
  const caption = inner(wrap, "caption");
  const heading = caption ? `${label}. ${caption}` : label;
  const rows = [...wrap.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)]
    .map((row) =>
      [...row[1].matchAll(/<t[hd]\b[^>]*>([\s\S]*?)<\/t[hd]>/g)]
        .map((cell) => cell[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())
        .join(" | "),
    )
    .filter((row) => row.replace(/[\s|]/g, "") !== "");
  if (rows.length === 0) return `\n[${heading}. This table is a picture and could not be read.]\n`;
  const notes = inner(wrap, "table-wrap-foot");
  let body = rows.join("\n");
  if (body.length > MAX_TABLE_CHARS) body = `${body.slice(0, MAX_TABLE_CHARS)}\n[The rest of this table was left out because it is very long.]`;
  return `\n[${heading}]\n${body}\n${notes ? `Notes: ${notes}\n` : ""}[End of ${label}]\n`;
}

/** A figure cannot be read, but its caption often says what it shows. */
function figureToText(fig: string): string {
  const label = inner(fig, "label") || "Figure";
  const caption = inner(fig, "caption");
  return caption ? `\n[${label}, not shown. Its caption: ${caption}]\n` : "";
}

function stripTags(xml: string): string {
  return xml
    .replace(/<xref[^>]*>[\s\S]*?<\/xref>/g, "")
    .replace(/<table-wrap(?:\s[^>]*)?>[\s\S]*?<\/table-wrap>/g, tableToText)
    .replace(/<fig(?:\s[^>]*)?>[\s\S]*?<\/fig>/g, figureToText)
    .replace(/<title>/g, "\n## ")
    .replace(/<\/title>/g, "\n")
    .replace(/<\/p>/g, "\n")
    .replace(/<[^>]+>/g, "")
    // Character references such as &#x2013; (a dash) or &#177; (plus-minus) become the character itself.
    .replace(/&#x([0-9a-f]{1,6});/gi, (_, hex: string) => codePoint(parseInt(hex, 16)))
    .replace(/&#(\d{1,7});/g, (_, dec: string) => codePoint(parseInt(dec, 10)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** What the writer and the checker were able to read of a paper. */
export type StudyBasis = "full-text" | "full-text-cut" | "abstract";

/**
 * How much of a paper's text the writer and the checker are given. Most papers
 * are shorter than this. A longer limit costs more for every long paper.
 */
export const FULL_TEXT_MAX_CHARS = 100_000;

/** Added where a long paper's text stops, so the reader of the text knows it is not the end. */
export const TRUNCATION_MARK = "[Full text truncated]";

export function basisOf(fullText: string | null): StudyBasis {
  if (fullText === null) return "abstract";
  return fullText.includes(TRUNCATION_MARK) ? "full-text-cut" : "full-text";
}

/** Words that mark a funding or conflict-of-interest statement. */
const DECLARATION = /fund|financial support|competing interest|conflicts? of interest|declaration of interest|disclosure/i;

/**
 * Reduce a paper's full-text XML to plain text: the body, plus the funding and
 * conflict-of-interest statements, which sit outside the body. Tables become
 * plain rows and figures become their captions. The reference list is left
 * out, and a very long body is cut at `maxChars` and marked. Returns null when
 * the file holds no usable full text.
 */
export function fullTextFromXml(xml: string, maxChars = FULL_TEXT_MAX_CHARS): string | null {
  if (!xml.includes("<body")) return null;
  const body = stripTags(xml.split(/<body[^>]*>/)[1]?.split("</body>")[0] ?? "");
  if (body.length < 1000) return null;

  // Funding and declared interests. Journals put these in different places:
  // a statement in the header, a note beside the author list, a titled section
  // (sometimes at the very end of the body, past where long papers are cut),
  // or the end matter. Collect them all, so a paper that states them is never
  // recorded as silent.
  const fundingStatements = [...xml.matchAll(/<funding-statement[^>]*>([\s\S]*?)<\/funding-statement>/g)].map((m) => m[1]);
  const authorNotes = [...(xml.match(/<author-notes[^>]*>[\s\S]*?<\/author-notes>/)?.[0] ?? "").matchAll(/<fn\b[^>]*>([\s\S]*?)<\/fn>/g)]
    .map((m) => m[1])
    .filter((t) => DECLARATION.test(t));
  const titledSections = [...xml.matchAll(/<sec\b[^>]*>\s*<title>([\s\S]*?)<\/title>([\s\S]*?)<\/sec>/g)]
    .filter((m) => DECLARATION.test(m[1]) && m[2].length < 3000)
    .map((m) => `${m[1]}: ${m[2]}`);
  const back = (xml.split(/<back[^>]*>/)[1]?.split("</back>")[0] ?? "").replace(/<ref-list[\s\S]*?<\/ref-list>/g, "");
  const seen = new Set<string>();
  const declarations = [...fundingStatements, ...authorNotes, ...titledSections, back]
    .map((part) => stripTags(part))
    .filter((part) => part && !seen.has(part) && seen.add(part))
    .join("\n")
    .slice(0, 6000);

  const main = body.length > maxChars ? body.slice(0, maxChars) + `\n\n${TRUNCATION_MARK}` : body;
  return declarations.length > 40
    ? `${main}\n\n## Declarations (funding, conflicts of interest, acknowledgements)\n${declarations}`
    : main;
}

/**
 * For open-access papers, fetch the full text from Europe PMC as plain text.
 * Returns null only when Europe PMC says it has no full text for the paper.
 * A failed request is retried, and if it keeps failing this throws: a paper
 * whose full text exists must not be judged on its abstract alone just because
 * the library was busy for a moment.
 */
export async function fetchOpenAccessFullText(pmcid: string, maxChars = FULL_TEXT_MAX_CHARS): Promise<string | null> {
  const url = `${EUROPE_PMC}/${pmcid}/fullTextXML`;
  let lastError = "";
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, attempt * 3000));
    let res: Response;
    try {
      res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
    } catch (err) {
      lastError = `network error for ${url}: ${(err as Error).message}`;
      continue;
    }
    if (res.ok) return fullTextFromXml(await res.text(), maxChars);
    if (res.status === 404) return null;
    lastError = `${res.status} ${res.statusText} for ${url}`;
    if (res.status < 500 && res.status !== 429) break;
  }
  throw new Error(`Could not fetch the full text (${lastError})`);
}
