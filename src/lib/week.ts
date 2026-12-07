import { cacheLife } from "next/cache";

export type WeekInfo = {
  /** ISO week number, 1 to 53 */
  week: number;
  year: number;
  /** Monday of this week, as an ISO date */
  monday: string;
};

/**
 * The current week. Reading the clock is cached, so pages that use it are
 * still prebuilt, and refreshed in the background about once an hour.
 */
export async function getCurrentWeek(): Promise<WeekInfo> {
  "use cache";
  cacheLife("hours");

  const now = new Date();
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const weekday = day.getUTCDay() || 7; // Monday = 1 ... Sunday = 7
  const monday = new Date(day);
  monday.setUTCDate(day.getUTCDate() - weekday + 1);

  // ISO weeks belong to the year their Thursday falls in.
  const thursday = new Date(monday);
  thursday.setUTCDate(monday.getUTCDate() + 3);
  const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((thursday.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);

  return { week, year: thursday.getUTCFullYear(), monday: monday.toISOString().slice(0, 10) };
}
