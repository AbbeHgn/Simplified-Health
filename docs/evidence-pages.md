# Consensus pages and myth pages

Two kinds of page sum up several sources at once:

- **Consensus pages** (`/consensus`) explain the overall state of the research on one question.
- **Myth pages** (`/myths`) answer a common question with one of five verdicts.

Because a mistake on such a page would matter more than on a summary of one study, **nothing is shown on the site until a named person has read the page against its sources.** The daily pipeline does not write these pages and cannot publish them. A test checks both.

## Where things are

| What | Where |
| --- | --- |
| Consensus files | `src/content/consensus/*.md` |
| Myth files | `src/content/myths/*.md` |
| Format, rules and loading | `src/lib/evidence-pages.ts` |
| Page parts | `src/components/evidence/parts.tsx` |
| Routes | `src/app/consensus/`, `src/app/myths/` |
| Tests | `tests/evidence-pages.test.ts` |

A file is front matter only. The file name becomes the address.

## What a file must hold

Both kinds:

- `title`, `summary`, `drafted` (date the draft was written)
- `sources`: each with `id`, `kind` (`meta-analysis`, `systematic-review`, `guideline`, `position-paper`, `trial` or `observational`), `citation`, `url` (https), `checked` (the date the source was opened and compared with what the page says) and `read` (what was read: the abstract, the full text and so on)
- `related`: slugs of research summaries on this site (optional)
- `corrections`: dated notes for any change after publication

Consensus pages also need `overall`, `strong`, `uncertain`, `practical` and `exceptions`. `disagree` may be empty: we do not invent a disagreement to fill a heading.

Myth pages also need `verdict` (`supported`, `mostly-unsupported`, `partially-true`, `context-dependent` or `insufficient`), `answer`, `evidence` and `limits`. The title is the question, ending in a question mark.

Every statement is written as `{ text, sources: [ids] }`.

## The rules the code enforces

A page that breaks any of these is not shown, reviewed or not. `npm test` lists what is wrong.

1. Every statement about the research names at least one listed source.
2. Every listed source is used by at least one statement, so a list cannot be padded.
3. A consensus page has at least two sources, one of them a systematic review or meta-analysis.
4. Every source has an https address, a kind, a check date and a note on what was read.
5. Related summaries must exist.
6. A review record needs a name from `knownReviewers` in `src/lib/evidence-pages.ts` and a date that is not before the draft or before any source's check date.
7. An expert review needs a name, credentials and a date, and cannot stand without the ordinary review.

What the code cannot check is whether a statement is true to its source. That is the reviewer's job.

## Publishing a page

1. Read the draft beside each of its sources. Check every number and every "who said what".
2. If something is wrong, fix the file (or ask for a fix) and read it again.
3. Add the review record to the front matter:

   ```yaml
   reviewed:
     by: "Albin Hagensen"
     date: "2026-12-20"
   ```

4. Commit. On the next deploy the page appears, the section gets its link in the footer and the pages join the sitemap. While a section has no published page, its index page says so and is kept out of search engines.

The published page states who read it and when, and says in plain words that nobody with medical or scientific training has reviewed it, unless an `expertReviewed` record with real credentials is added.

To take a page down, remove the `reviewed` record.

## Current state

Two drafts exist, both on protein and both built from sources that were opened on 10 December 2026. Neither has been reviewed by a person, so neither is on the site:

- `src/content/consensus/how-much-protein-a-day.md`
- `src/content/myths/is-more-protein-always-better.md`
