# Simplified Health

New health and fitness research, rewritten in plain words. Every summary links to the original study.

Topics: muscle growth, heart health, brain foods, sleep. Plus a glossary that decodes research jargon.

## Run it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## How content works

- Articles live in `src/content/articles/*.md`. The file name becomes the URL (`/articles/<file-name>`).
- Each article has a front-matter block (title, summary, topic, date, evidence rating, study type, source link, glossary terms, takeaways) and a markdown body with the sections **What they studied**, **What they found**, **How strong is this evidence?** and **What it means for you**.
- Topics are defined in `src/content/topics.ts` (nine sections: muscle growth, heart health, brain foods, sleep, longevity, nutrition and supplements, fat loss, cardio and fitness, stress and mood), glossary terms in `src/content/glossary.ts`.
- To add a topic: add it to `topics.ts`, give it a search in `scripts/pipeline/config.ts` and a list of videos in `src/content/videos.ts`.
- Videos on topic pages are listed in `src/content/videos.ts`. They play through YouTube's privacy-enhanced player and nothing is loaded from YouTube until a visitor presses play. Only add videos from public health bodies, universities or similar, and check that the id works.
- Evidence ratings: `strong`, `moderate`, `early`, `mixed`. See `/about` for what each means.

## Workouts

- `/workouts` shows a plan of the week (it changes every Monday), ready-made plans by goal and the basics for busy people.
- `/workouts/plan-finder` asks six questions and builds a personal plan in the visitor's browser. Answers are kept in that browser only; nothing is sent to a server, and no AI call is made, so it costs nothing to run.
- The rules live in `src/lib/workouts/`: `exercises.ts` (exercise library per equipment type), `plan.ts` (weekly splits, sets, reps, rest, protein and step targets, safety notes, the studies each rule comes from, and the ready-made plans).

## Trust and checks

- Every pipeline summary is checked by a second, independent Claude call (`scripts/pipeline/verify.ts`) that compares each claim with the study. A summary that fails is rewritten once; if it fails again it is not published. Passing summaries get an `accuracyCheck` stamp in their front matter, shown at the bottom of the article.
- `npm run recheck` runs the same check on summaries already on the site. `npm run recheck -- --fix` (what the "recheck" option does when running the workflow by hand) also rewrites the ones that fail, keeps the new version only if it passes, and adds a dated note under `corrections` in the front matter, which is shown at the bottom of the article.
- A person can mark a summary as read by adding `reviewed: { by: "Name", date: "YYYY-MM-DD" }` to its front matter.
- `/how-we-work`, `/privacy` and `/terms` explain the process and rules. The public contact address is `contactEmail` in `src/lib/site.ts`.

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

Next.js (App Router) · Tailwind CSS · Markdown via gray-matter and marked · Fonts bundled locally with Fontsource.

## Not medical advice

The site explains published research. It is not medical advice.
