export const USER_CONTEST_RANKING_QUERY = /* GraphQL */ `
  query userContestRankingInfo($username: String!) {
    userContestRanking(username: $username) {
      attendedContestsCount
      rating
      globalRanking
      totalParticipants
      topPercentage
      badge {
        name
      }
    }
  }
`;

export interface UserContestRankingRaw {
  userContestRanking: {
    attendedContestsCount: number | null;
    rating: number | null;
    globalRanking: number | null;
    totalParticipants: number | null;
    topPercentage: number | null;
    badge: { name: string } | null;
  } | null;
}
