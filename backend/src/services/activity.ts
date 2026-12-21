import { gql } from "../graphql/client";
import { USER_CALENDAR_QUERY, UserCalendarRaw } from "../graphql/queries/userCalendar";
import { Calendar, CalendarPoint } from "../types";

function toISODate(epochSeconds: number): string {
  const d = new Date(epochSeconds * 1000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function fetchCalendar(username: string, year?: number): Promise<Calendar | null> {
  const data = await gql<UserCalendarRaw>(USER_CALENDAR_QUERY, { username, year });
  const cal = data.matchedUser?.userCalendar;
  if (!cal) return null;

  let points: CalendarPoint[] = [];
  if (cal.submissionCalendar) {
    try {
      const parsed = JSON.parse(cal.submissionCalendar) as Record<string, number>;
      points = Object.entries(parsed)
        .map(([ts, count]) => ({ date: toISODate(Number(ts)), count: Number(count) }))
        .sort((a, b) => (a.date < b.date ? -1 : 1));
    } catch {
      points = [];
    }
  }

  return {
    totalActiveDays: cal.totalActiveDays ?? null,
    streak: cal.streak ?? null,
    activeYears: cal.activeYears ?? null,
    points,
  };
}
