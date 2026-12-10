/**
 * The weekly roundup as data: which study leads, what each line contains,
 * the plain-text email made from it, and the checks on a signup. Nothing here
 * sends email; the tests also pin down that the site does not claim to.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { getAllArticles } from "../src/lib/articles";
import { buildIssue, newsletterOpen, pickFeatured, renderIssueText, toolOfWeek, validateSignup } from "../src/lib/newsletter";
import { getWeeks } from "../src/lib/weekly";

test("every week with summaries makes an issue, and every summary of the week is in it exactly once", () => {
  const weeks = getWeeks();
  assert.ok(weeks.length > 0);
  for (const week of weeks) {
    const issue = buildIssue(week);
    const slugs = [issue.featured.slug, ...issue.others.map((o) => o.slug)];
    assert.deepEqual([...slugs].sort(), week.articles.map((a) => a.slug).sort());
    for (const item of [issue.featured, ...issue.others]) {
      assert.ok(item.takeaway.length > 20, `${item.slug} has a takeaway`);
      assert.ok(item.caution.length > 20, `${item.slug} says how sure the evidence is`);
      assert.match(item.studyUrl, /^https:\/\/(doi\.org|pubmed\.ncbi\.nlm\.nih\.gov)\//, `${item.slug} links to the original study`);
      assert.match(item.url, /\/articles\//);
    }
  }
});

test("the lead study is the best-supported one of the week, by rule", () => {
  const articles = getAllArticles();
  const featured = pickFeatured(articles);
  const order = ["strong", "moderate", "limited", "mixed", "insufficient"];
  const best = Math.min(...articles.map((a) => order.indexOf(a.evidence)));
  assert.equal(order.indexOf(featured.evidence), best);
  // Among equally rated studies the newest leads.
  const same = articles.filter((a) => a.evidence === featured.evidence);
  assert.ok(same.every((a) => a.date <= featured.date));
  // The same input always gives the same pick.
  assert.equal(pickFeatured([...articles].reverse()).slug, featured.slug);
});

test("the tool of the week rotates and is worked out from the date alone", () => {
  const a = toolOfWeek("2026-12-07");
  const b = toolOfWeek("2026-12-14");
  assert.notEqual(a.url, b.url);
  assert.equal(toolOfWeek("2026-12-07").url, a.url);
  assert.equal(toolOfWeek("2027-01-04").url, a.url, "four tools, so the same one returns after four weeks");
  assert.match(a.url, /\/tools\/[a-z-]+$/);
});

test("the plain-text email holds every study, its source and the AI notice, and no tracking", () => {
  const issue = buildIssue(getWeeks()[0]);
  const text = renderIssueText(issue);
  for (const item of [issue.featured, ...issue.others]) {
    assert.ok(text.includes(item.title));
    assert.ok(text.includes(item.url));
    assert.ok(text.includes(item.studyUrl));
    assert.ok(text.includes(`Evidence: ${item.rating}.`));
  }
  assert.ok(text.includes("START HERE"));
  assert.ok(text.includes("written by AI"));
  assert.ok(text.includes("not medical advice"));
  assert.ok(!/<[a-z]/i.test(text), "plain text only");
  assert.ok(!/utm_|[?&]ref=|track/i.test(text), "no tracking parameters");
});

test("a signup needs a plausible address and explicit consent, and a filled hidden field is refused", () => {
  assert.deepEqual(validateSignup({ email: " Reader@Example.com ", consent: true }), { ok: true, email: "reader@example.com" });
  for (const email of ["", "reader", "reader@", "@example.com", "reader@example", "a b@example.com", "reader@@example.com", `${"a".repeat(250)}@example.com`, 42, null]) {
    const result = validateSignup({ email, consent: true });
    assert.equal(result.ok, false, String(email));
    if (!result.ok) assert.equal(result.reason, "email");
  }
  const noConsent = validateSignup({ email: "reader@example.com", consent: false });
  assert.equal(noConsent.ok === false && noConsent.reason, "consent");
  const preTicked = validateSignup({ email: "reader@example.com", consent: "true" });
  assert.equal(preTicked.ok, false, "only a real yes counts as consent");
  const bot = validateSignup({ email: "reader@example.com", consent: true, website: "http://spam.example" });
  assert.equal(bot.ok === false && bot.reason, "bot");
});

test("no signup form and no claim of a running newsletter while no email service is connected", () => {
  assert.equal(newsletterOpen(), false, "the newsletter is closed unless it is switched on deliberately");
  const read = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? read(path.join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []));
  const sources = read(path.join(process.cwd(), "src"));
  for (const file of sources) {
    const text = fs.readFileSync(file, "utf8");
    assert.ok(!/type="email"/.test(text) || /newsletterOpen\(\)/.test(text), `${file} has an email field that is not behind the newsletter switch`);
    assert.ok(!/(subscribe now|join \d[\d,]* (readers|subscribers)|sent every (monday|week))/i.test(text), `${file} claims a newsletter that does not exist`);
  }
});
