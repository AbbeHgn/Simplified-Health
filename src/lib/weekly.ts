import { getAllArticles, type Article } from "./articles";

export type Week = {
  /** Monday of the week, as an ISO date. Also used as the anchor on the page. */
  monday: string;
  sunday: string;
  articles: Article[];
};

/** Monday of the week a date falls in. Works from the date alone, no clock. */
export function mondayOf(isoDate: string): string {
  const d = new Date(isoDate + "T00:00:00Z");
  const weekday = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() - weekday + 1);
  return d.toISOString().slice(0, 10);
}

function addDays(isoDate: string, days: number): string {
  const d = new Date(isoDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Every week that has at least one summary, newest first. */
export function getWeeks(): Week[] {
  const byWeek = new Map<string, Article[]>();
  for (const a of getAllArticles()) {
    const monday = mondayOf(a.date);
    byWeek.set(monday, [...(byWeek.get(monday) ?? []), a]);
  }
  return [...byWeek.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .map(([monday, articles]) => ({ monday, sunday: addDays(monday, 6), articles }));
}
