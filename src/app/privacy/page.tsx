import type { Metadata } from "next";
import ProsePage from "@/components/Prose";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description: "What this site collects about you: almost nothing. No accounts, no advertising cookies, no trackers.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <ProsePage
      title="Privacy"
      path="/privacy"
      intro="The short version: we don't ask who you are, we don't track you across the web, and what you type into the plan finder never leaves your device."
      updated="9 December 2026"
    >
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>No accounts.</strong> You can read everything without signing up.
        </li>
        <li>
          <strong>No advertising or tracking cookies.</strong> The site sets no cookies at all, and
          there are no social media trackers or advertising scripts.
        </li>
        <li>
          <strong>No fonts or scripts from other companies.</strong> Everything the pages need is
          served from this site, so opening a page does not tell anyone else you were here. The one
          exception is a video you choose to play, described below.
        </li>
      </ul>

      <h2>The plan finder</h2>
      <p>
        Your answers, including weight, height and age if you give them, are used inside your browser
        to build the plan. They are saved in your browser&apos;s own storage on your device so the plan
        is there when you come back. They are never sent to us or to anyone else. Pressing
        &ldquo;Start over&rdquo; deletes them, and so does clearing your browser data.
      </p>

      <h2>Saved summaries</h2>
      <p>
        When you press &ldquo;Save&rdquo; on a summary, its title and address are stored in your
        browser&apos;s own storage on your device, so the list is there when you come back. The list is
        never sent to us or to anyone else. Removing a summary from the list, or clearing your browser
        data, deletes it.
      </p>

      <h2>Reporting a mistake</h2>
      <p>
        {site.contactEmail
          ? "If you email us about a mistake, we use your address only to reply to you."
          : "The \u201cReport an inaccuracy\u201d link opens a form on GitHub, where this site\u2019s code is kept. Reports there are public and you need a GitHub account to send one, so GitHub\u2019s own privacy rules apply. Do not put personal or health details in a report."}
      </p>

      <h2>Videos</h2>
      <p>
        Topic pages suggest videos hosted on YouTube. Nothing is loaded from YouTube when you open
        a page. A video only connects to YouTube when you press play, using YouTube&apos;s
        privacy-enhanced player, and from that moment{" "}
        <a href="https://policies.google.com/privacy">Google&apos;s privacy policy</a> applies to
        the video.
      </p>

      <h2>Hosting</h2>
      <p>
        The site is hosted by Vercel. Like every web host, it handles the technical details of each
        request, such as your IP address and browser type, in order to deliver pages and stop abuse.
        We do not use those records to identify or follow anyone. Vercel describes its handling in
        its <a href="https://vercel.com/legal/privacy-notice">privacy notice</a>.
      </p>

      <h2>Links to other sites</h2>
      <p>
        Summaries link to the original studies on sites such as PubMed and journal websites. Those
        sites have their own privacy rules, which apply once you follow a link.
      </p>

      <h2>Changes</h2>
      <p>
        If we add anything that changes this, such as a newsletter or visitor statistics, this page
        will be updated first and the date at the top will change.
      </p>

      {site.contactEmail && (
        <>
          <h2>Questions</h2>
          <p>
            Write to <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
          </p>
        </>
      )}
    </ProsePage>
  );
}
