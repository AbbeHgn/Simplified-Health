# Visitor statistics: what exists and what is left

**Today the site collects no visitor statistics.** No provider is installed, no script is loaded and nothing is sent anywhere. The privacy page says so, and promises that it will be updated before that changes. A test (`tests/analytics.test.ts`) fails if an analytics package or outside script is added without this being done on purpose.

Because nothing is measured, the site shows **no popularity numbers**: no "most read", no view counts, no "trending". None may be added until they can be read from real data.

## What is prepared

`src/lib/analytics.ts` holds the full list of things that may ever be counted, and the rules:

- An event is a name from a fixed list plus a few properties.
- A property is a word from a fixed set, true/false, or a rough size band (`0`, `1-5`, `6-20`, `21+`). Never free text.
- Never included: search words, anything typed into a calculator or its result, weight, height, age, email addresses, page addresses of individual visitors, or any identifier of a visitor or device.
- An event that carries anything outside the list is dropped whole.

| Event | What it would tell us | Wired into the page? |
| --- | --- | --- |
| `plan_built` | Which goals, days, levels, session lengths and equipment people pick in the plan finder | Yes |
| `plan_exported` | Whether plans are copied, saved or printed | Yes |
| `exercise_swapped` | Whether the Swap button is used | Yes |
| `tool_used` | Which calculators are used (never the numbers) | No |
| `library_searched` | Whether searches find anything (never the words) | No |
| `summary_saved` | Whether the reading list is used | No |
| `newsletter_signup` | Signups per place on the site (never the address) | No, there is no newsletter yet |
| `not_found` | Which sections people hit dead ends in | No |

"Wired" means the page calls `track()` at that moment. With no provider connected, `track()` returns at once and does nothing.

## What each question from the roadmap needs

| Question | Needs |
| --- | --- |
| Most-read summaries, popular topics | Page views only |
| Calculator and plan finder visits | Page views only (visits to those pages) |
| Calculator and plan finder *use*, search behaviour, signups | Custom events |
| Navigation difficulties | Page views of the "not found" page, plus the `not_found` and `library_searched` events |
| Returning visitors | Not possible without a cookie or another identifier kept on the visitor's device. That would need a consent banner under EU rules. Recommended: do not measure it. |
| Engagement (time on page, scroll depth) | Depends on the provider. Not prepared here. |

## Choosing a provider

Checked on 10 December 2026 in Vercel's own documentation (pricing page last updated 25 August 2026):

- **Vercel Web Analytics on the Hobby plan (free):** 50,000 events a month, data kept for one month, **page views only**. Custom events are not available on Hobby. When the limit is reached, collection pauses; there is no bill.
- **Vercel Web Analytics on Pro:** custom events included (two properties per event, or eight with the Web Analytics Plus add-on at 10 US dollars a month), 0.03 US dollars per 1,000 events, data kept for 12 months. Pro itself is a paid plan.
- Its script and its data route are served from the site's own address (`/_vercel/insights/*`), so the site's content security policy does not need to change.

Other privacy-focused services exist (Plausible, Umami, GoatCounter and others). Their current prices and limits were **not** checked for this document. Any of them would load a script from another address, so `next.config.ts` would need that address added to `script-src` and `connect-src`.

**Recommendation:** start with Vercel Web Analytics on the free plan when you want numbers. It answers the page-view questions at no cost. Decide about custom events later, since they need a paid plan. Note that several of the prepared events use more than two properties (`plan_built` has six), so on Pro without the add-on they would have to be trimmed.

## Steps to switch it on (none of these are done)

1. **You:** decide to do it. It is your site and your visitors.
2. **Update the privacy page first** (`src/app/privacy/page.tsx`): say that page views are counted, by whom, that no cookie is set, and link to the provider's privacy text. Change the date at the top.
3. **You:** in the Vercel dashboard, open the project, go to Analytics and press Enable.
4. Add the `@vercel/analytics` package and its `<Analytics />` component to `src/app/layout.tsx`, shown only when the environment variable `NEXT_PUBLIC_ANALYTICS` is `vercel`. Update the test that guards against analytics packages so that it expects exactly this one.
5. **You:** set `NEXT_PUBLIC_ANALYTICS=vercel` in the Vercel project's environment variables and redeploy.
6. Open the site and check the browser's network tab for one request to `/_vercel/insights/view` per page, and that the response sets no cookie.
7. For custom events (Pro only): connect `track()` to the provider with `setAnalyticsSink`, and wire the remaining events in the table above.

## Environment variables

| Name | Value today | Meaning |
| --- | --- | --- |
| `NEXT_PUBLIC_ANALYTICS` | not set | Which provider is on. Not set means nothing is collected. |
