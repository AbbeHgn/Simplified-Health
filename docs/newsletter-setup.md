# Newsletter: what exists and what is left to do

No email is sent by this site today. This file says what has been prepared,
and what has to happen before a weekly email can start.

## What exists

- `src/lib/newsletter.ts`
  - `buildIssue(week)` turns one week of summaries into an issue: the study to
    start with, the other studies, each with its one-line takeaway, evidence
    rating, a caution and links to the summary and to the original study, plus
    a "tool to try".
  - `renderIssueText(issue)` renders that issue as a plain-text email.
  - `validateSignup(input)` checks an email address, requires explicit consent
    and refuses submissions that fill a hidden field (a simple spam trap).
  - `newsletterOpen()` is `false` until `NEXT_PUBLIC_NEWSLETTER_OPEN=true` is
    set. While it is false the site shows no signup form and says plainly that
    there is no newsletter yet.
- `/weekly` shows the same issue content on the site.
- `tests/newsletter.test.ts` covers all of the above, and fails if an email
  field or a claim such as "subscribe now" appears while the switch is off.

## What is left, in order

1. **A domain.** Email services need the sender address to be on a domain the
   site owner controls (a Gmail address is refused or lands in spam). The site
   owner chose to wait with the newsletter until a domain is bought.
2. **An account with an email service**, created by the site owner. The service
   must offer: an API to add a subscriber, double opt-in (a confirmation email
   before anyone is added), an unsubscribe link in every email, and data
   processing terms that fit EU law. Check the free plan's current limits on
   the service's own pricing page before choosing.
3. **A signup endpoint**: a route handler at `src/app/api/subscribe/route.ts`
   that runs `validateSignup`, then calls the service's API, and returns a
   clear success or error. It needs a limit on requests per address. It has
   not been written, because it cannot be tested without the account.
4. **A signup form** on `/weekly` (the marked spot in the sidebar) and the home
   page: email field, an unticked consent box, the hidden spam-trap field,
   success and error states, and a link to the privacy page.
5. **Sending**: a weekly scheduled job that builds the latest issue and hands
   `renderIssueText` (and an HTML version, if wanted) to the service.
6. **Privacy page**: name the email service, what is stored (the address and
   the date of consent) and how to unsubscribe, before the form goes live.

## Environment variables (none are set today)

| Name | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_NEWSLETTER_OPEN` | Vercel project | `true` shows the signup form. Set it only after steps 1 to 6. |
| `NEWSLETTER_API_KEY` | Vercel project, as a secret | The email service's API key, used only by the signup endpoint. Never commit it. |
| `NEWSLETTER_LIST_ID` | Vercel project | The list or form to add subscribers to, if the service needs one. |

The two service variables are names reserved for step 3. Nothing reads them yet.
