import { gql } from "./graphql/client.js";
import {
  QUESTION_DIFFICULTY_QUERY,
  RECENT_AC_SUBMISSIONS_QUERY,
} from "./graphql/queries/recentSubmissions.js";

export async function fetchRecent(username, limit = 15, withDifficulty = true) {
  const data = await gql(RECENT_AC_SUBMISSIONS_QUERY, { username, limit });
  const items = data.recentAcSubmissionList ?? [];

  const base = items.map((s) => ({
    id: s.id,
    title: s.title,
    titleSlug: s.titleSlug,
    submittedAt: new Date(Number(s.timestamp) * 1000).toISOString(),
    difficulty: null,
  }));

  if (!withDifficulty) return base;

  const uniqueSlugs = Array.from(new Set(base.map((b) => b.titleSlug)));
  const diffMap = new Map();
  await Promise.all(
    uniqueSlugs.map(async (slug) => {
      try {
        const res = await gql(QUESTION_DIFFICULTY_QUERY, { titleSlug: slug });
        diffMap.set(slug, res.question?.difficulty ?? null);
      } catch {
        diffMap.set(slug, null);
      }
    })
  );

  return base.map((b) => ({ ...b, difficulty: diffMap.get(b.titleSlug) ?? null }));
}
