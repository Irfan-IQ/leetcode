import { gql } from "./graphql/client.js";
import { USER_CALENDAR_QUERY } from "./graphql/queries/userCalendar.js";

function toISODate(epochSeconds) {
  const d = new Date(epochSeconds * 1000);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export async function fetchCalendar(username, year) {
  const data = await gql(USER_CALENDAR_QUERY, { username, year });
  const cal = data.matchedUser?.userCalendar;
  if (!cal) return null;

  let points = [];
  if (cal.submissionCalendar) {
    try {
      const parsed = JSON.parse(cal.submissionCalendar);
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
