import { gql } from "../graphql/client";
import {
  QUESTION_DIFFICULTY_QUERY,
  QuestionDifficultyRaw,
  RECENT_AC_SUBMISSIONS_QUERY,
  RecentAcRaw,
} from "../graphql/queries/recentSubmissions";
import { RecentSubmission } from "../types";

export async function fetchRecent(
  username: string,
  limit = 15,
  withDifficulty = true,
): Promise<RecentSubmission[]> {
  const data = await gql<RecentAcRaw>(RECENT_AC_SUBMISSIONS_QUERY, { username, limit });
  const items = data.recentAcSubmissionList ?? [];

  const base = items.map((s) => ({
    id: s.id,
    title: s.title,
    titleSlug: s.titleSlug,
    submittedAt: new Date(Number(s.timestamp) * 1000).toISOString(),
    difficulty: null as RecentSubmission["difficulty"],
  }));

  if (!withDifficulty) return base;

  const uniqueSlugs = Array.from(new Set(base.map((b) => b.titleSlug)));
  const diffMap = new Map<string, RecentSubmission["difficulty"]>();
  await Promise.all(
    uniqueSlugs.map(async (slug) => {
      try {
        const res = await gql<QuestionDifficultyRaw>(QUESTION_DIFFICULTY_QUERY, { titleSlug: slug });
        diffMap.set(slug, res.question?.difficulty ?? null);
      } catch {
        diffMap.set(slug, null);
      }
    }),
  );

  return base.map((b) => ({ ...b, difficulty: diffMap.get(b.titleSlug) ?? null }));
}
