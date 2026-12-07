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
- Topics are defined in `src/content/topics.ts`, glossary terms in `src/content/glossary.ts`.
- Evidence ratings: `strong`, `moderate`, `early`, `mixed`. See `/about` for what each means.

The daily AI pipeline (Step 2 of the plan) will write new markdown files into `src/content/articles/` in the same format.

## Stack

Next.js (App Router) · Tailwind CSS · Markdown via gray-matter and marked · Fonts bundled locally with Fontsource.

## Not medical advice

The site explains published research. It is not medical advice.
