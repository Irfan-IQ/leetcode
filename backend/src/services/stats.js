import { gql } from "./graphql/client.js";
import { SUBMIT_STATS_QUERY } from "./graphql/queries/submitStats.js";

function pick(arr, key) {
  return (arr ?? []).find((x) => x.difficulty === key);
}

export async function fetchStats(username) {
  const data = await gql(SUBMIT_STATS_QUERY, { username });
  if (!data.matchedUser) return null;

  const ac = data.matchedUser.submitStats?.acSubmissionNum ?? [];
  const tot = data.matchedUser.submitStats?.totalSubmissionNum ?? [];

  const totals = {
    easy: pick(data.allQuestionsCount, "Easy")?.count ?? 0,
    medium: pick(data.allQuestionsCount, "Medium")?.count ?? 0,
    hard: pick(data.allQuestionsCount, "Hard")?.count ?? 0,
    total: pick(data.allQuestionsCount, "All")?.count ?? 0,
  };

  const solved = {
    all: pick(ac, "All")?.count ?? 0,
    easy: pick(ac, "Easy")?.count ?? 0,
    medium: pick(ac, "Medium")?.count ?? 0,
    hard: pick(ac, "Hard")?.count ?? 0,
  };

  const submissions = {
    all: pick(tot, "All")?.submissions ?? pick(tot, "All")?.count ?? 0,
    easy: pick(tot, "Easy")?.submissions ?? pick(tot, "Easy")?.count ?? 0,
    medium: pick(tot, "Medium")?.submissions ?? pick(tot, "Medium")?.count ?? 0,
    hard: pick(tot, "Hard")?.submissions ?? pick(tot, "Hard")?.count ?? 0,
  };

  const acSubs = pick(ac, "All")?.submissions ?? null;
  const acceptanceRate =
    acSubs !== null && submissions.all > 0 ? (acSubs / submissions.all) * 100 : null;

  return { solved, submissions, totals, acceptedSubmissions: acSubs, acceptanceRate };
}
