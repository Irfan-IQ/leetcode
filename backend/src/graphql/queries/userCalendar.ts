export const USER_CALENDAR_QUERY = /* GraphQL */ `
  query userProfileCalendar($username: String!, $year: Int) {
    matchedUser(username: $username) {
      userCalendar(year: $year) {
        activeYears
        streak
        totalActiveDays
        dccBadges {
          timestamp
          badge {
            name
            icon
          }
        }
        submissionCalendar
      }
    }
  }
`;

export interface UserCalendarRaw {
  matchedUser: {
    userCalendar: {
      activeYears: number[] | null;
      streak: number | null;
      totalActiveDays: number | null;
      dccBadges: Array<{
        timestamp: number;
        badge: { name: string; icon: string } | null;
      }> | null;
      submissionCalendar: string | null;
    } | null;
  } | null;
}
