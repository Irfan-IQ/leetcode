export const RECENT_AC_SUBMISSIONS_QUERY = /* GraphQL */ `
  query recentAcSubmissions($username: String!, $limit: Int!) {
    recentAcSubmissionList(username: $username, limit: $limit) {
      id
      title
      titleSlug
      timestamp
    }
  }
`;

export interface RecentAcRaw {
  recentAcSubmissionList: Array<{
    id: string;
    title: string;
    titleSlug: string;
    timestamp: string;
  }> | null;
}

export const QUESTION_DIFFICULTY_QUERY = /* GraphQL */ `
  query questionDifficulty($titleSlug: String!) {
    question(titleSlug: $titleSlug) {
      difficulty
    }
  }
`;

export interface QuestionDifficultyRaw {
  question: { difficulty: "Easy" | "Medium" | "Hard" } | null;
}
