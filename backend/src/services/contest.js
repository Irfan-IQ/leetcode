import { gql } from "./graphql/client.js";
import { USER_CONTEST_RANKING_QUERY } from "./graphql/queries/userContestRanking.js";

export async function fetchContest(username) {
  const data = await gql(USER_CONTEST_RANKING_QUERY, { username });
  const c = data.userContestRanking;
  if (!c) return null;
  return {
    attended: c.attendedContestsCount ?? null,
    rating: c.rating ?? null,
    globalRanking: c.globalRanking ?? null,
    totalParticipants: c.totalParticipants ?? null,
    topPercentage: c.topPercentage ?? null,
    badge: c.badge?.name ?? null,
  };
}
