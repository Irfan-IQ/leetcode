import { gql } from "../graphql/client";
import {
  USER_CONTEST_RANKING_QUERY,
  UserContestRankingRaw,
} from "../graphql/queries/userContestRanking";
import { ContestRanking } from "../types";

export async function fetchContest(username: string): Promise<ContestRanking | null> {
  const data = await gql<UserContestRankingRaw>(USER_CONTEST_RANKING_QUERY, { username });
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
