# Simplified Health

New health and fitness research, rewritten in plain words. Every summary links to the original study.

Nine topics (only the ones that have summaries are shown in menus), a glossary that decodes research jargon, workout plans built from published research, and an editorial methodology page that explains how everything is chosen, written, checked and corrected.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Before opening a pull request, run the same checks the "Checks" workflow runs:

```bash
npm run lint        # code style
npm test            # content, labelling and pipeline tests (node test runner)
npm run build       # full production build
npm run typecheck   # types (run after a build, which generates the route types)
```

## Settings

No setting is required to run the site. These are optional and are read from the environment (in Vercel: Project, Settings, Environment Variables):

| Variable | What it does |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | The public address, for example `https://example.com`. Every canonical link, the sitemap, the RSS feed and social cards follow it. Leave unset to use the Vercel address. Set this when moving to a custom domain. |
| `GOOGLE_SITE_VERIFICATION` | The code Google Search Console gives you (the `content` value of its meta tag), to prove you own the site. |
| `ANTHROPIC_API_KEY` | Only for the daily pipeline, as a GitHub Actions secret. Never put it in the code or in Vercel. |

Other site-wide values (name, owner, contact email, repository) are in `src/lib/site.ts`.

## Design system

- Colours, fonts, shadows and the dark theme are CSS variables in `src/app/globals.css`, mapped to Tailwind names (`bg-canvas`, `bg-surface`, `text-ink`, `text-link`, `bg-primary`, `bg-forest`, `border-line`). Change a colour there and the whole site follows.
- Shared classes: `.container-page`, `.btn` (`.btn-primary`, `.btn-secondary`, `.btn-lime`, `.btn-quiet`), `.card`, `.card-link`, `.link`, `.eyebrow`, `.prose-cozy`, `.ev-*` for evidence ratings.
- Shared components in `src/components/`: `PageHeader`, `Breadcrumbs`, `ArticleCard`, `TopicCard`, `EvidenceBadge`, `ReviewStatus`, `TableOfContents`, `SiteHeader`, `SiteFooter`, and icons in `src/components/ui/` (lucide-react; no emoji).

## How content works

- Articles live in `src/content/articles/*.md`. The file name becomes the URL (`/articles/<file-name>`).
- Each article has a front-matter block and a markdown body. Front matter: `title` (a question), `finding` (what this one study found), `summary`, `topic`, `date` (summary published), `evidence`, `evidenceReason`, `studyType`, `source` (`title`, `journal`, `year`, `url`, `doi`, `published`, `authors`, `openAccess`), `study` (`basis`, `participants`, `population`, `duration`, `funding`, `conflicts`), `terms`, `takeaways`, and the review record (`generated`, `accuracyCheck`, `reviewed`, `expertReviewed`, `correctionRequired`, `corrections`).
- New summaries have the sections **The research question**, **What the researchers did**, **What they found**, **What this means in practice**, **Who this applies to**, **Limitations** and **How it fits with other research**. Summaries written before 9 December 2026 have four sections and no `study` block; the page says which details were not recorded.
- `status: draft` in the front matter keeps a file off the site.
- Topics are defined in `src/content/topics.ts` (nine sections: muscle growth, heart health, brain foods, sleep, longevity, nutrition and supplements, fat loss, cardio and fitness, stress and mood), glossary terms in `src/content/glossary.ts`.
- To add a topic: add it to `topics.ts`, give it a search in `scripts/pipeline/config.ts` and a list of videos in `src/content/videos.ts`.
- Videos on topic pages are listed in `src/content/videos.ts`. They play through YouTube's privacy-enhanced player and nothing is loaded from YouTube until a visitor presses play. Only add videos from public health bodies, universities or similar, and check that the id works.
- Evidence ratings: `strong`, `moderate`, `limited`, `mixed`, `insufficient` (older files say `early`, which is shown as limited). The meaning and the rule for each live in `src/lib/article-format.ts`, and the writer, the fact-checker and the methodology page all read them from there.
- A topic with no summaries is left out of menus and the sitemap and is marked noindex until it has one.

## Workouts

- `/workouts` shows a plan of the week (it changes every Monday), ready-made plans by goal and the basics for busy people.
- `/workouts/plan-finder` asks six questions and builds a personal plan in the visitor's browser. Answers are kept in that browser only; nothing is sent to a server, and no AI call is made, so it costs nothing to run.
- The rules live in `src/lib/workouts/`: `exercises.ts` (exercise library per equipment type), `plan.ts` (weekly splits, sets, reps, rest, protein and step targets, safety notes, the studies each rule comes from, and the ready-made plans).

## Trust and checks

- Every pipeline summary is checked by a second, independent Claude call (`scripts/pipeline/verify.ts`) that compares each claim with the study. A summary that fails is rewritten once; if it fails again it is not published. Passing summaries get an `accuracyCheck` stamp in their front matter, shown at the bottom of the article.
- `npm run recheck` runs the same check on summaries already on the site. `npm run recheck -- --fix` (what the "recheck" option does when running the workflow by hand) also rewrites the ones that fail, keeps the new version only if it passes, and adds a dated note under `corrections` in the front matter, which is shown at the bottom of the article.
- The label on a summary ("Human review pending", "Human reviewed", "Expert reviewed", "Correction in progress") is worked out in `src/lib/editorial.ts` from the review record. It cannot be typed in as text.
- A person marks a summary as read by adding `reviewed: { by: "Name", date: "YYYY-MM-DD" }` to its front matter. An expert review needs `expertReviewed: { by, credentials, date }`. Only add these when a real person did the review.
- `correctionRequired: "what is wrong"` shows a notice on the summary until it is fixed.
- `/how-we-work` is the editorial methodology (`/methodology` redirects to it). `/privacy` and `/terms` hold the rules. The public contact address is `contactEmail` in `src/lib/site.ts`; while it is empty, "Report an inaccuracy" opens a prefilled issue on GitHub.
- Saved summaries (`/saved`) are kept in the visitor's browser only.

## Daily research pipeline

Every morning a GitHub Action (`.github/workflows/daily-research.yml`) runs `npm run research`, which:

1. Searches [Europe PMC](https://europepmc.org/) (it indexes PubMed/MEDLINE plus open-access full text, so it covers the British Journal of Sports Medicine, European Journal of Applied Physiology, Muscles and the Journal of Muscle Research and Cell Motility) for meta-analyses, systematic reviews and randomised trials from the last two weeks, one search per topic.
2. Filters out animal and cell studies, protocols, editorials and anything already on the site, then ranks what's left (meta-analyses first, then open access, trusted journals, detailed abstracts).
3. Asks Claude to write a summary in the site's format from the abstract (and the full text when it's open access). Claude can also mark a study as unsuitable for a general audience, in which case it is skipped.
4. Writes the markdown file into `src/content/articles/`, records the paper in `src/content/seen.json` so it's never picked twice, checks the site still builds, and commits to `main`. Vercel then deploys automatically.

Code lives in `scripts/pipeline/`. Useful commands:

```bash
npm run research -- --dry-run     # list candidates, no Claude calls, nothing written
npm run research -- --max 1       # publish at most one article
npm run research -- --topic sleep # one topic only
```

The pipeline needs an `ANTHROPIC_API_KEY` (as a GitHub Actions secret, or in your shell for local runs). A dry run needs no key. Cost is roughly a few cents per article.

## Stack

Next.js (App Router) · Tailwind CSS · Markdown via gray-matter and marked · lucide-react icons · Inter and Source Serif 4, bundled locally with Fontsource and loaded through `next/font`.

Security headers, including the Content-Security-Policy, are set in `next.config.ts`. The only outside frame allowed is YouTube's privacy-enhanced player.

## Not medical advice

The site explains published research. It is not medical advice.
