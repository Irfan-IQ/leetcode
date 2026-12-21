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

export const QUESTION_DIFFICULTY_QUERY = /* GraphQL */ `
  query questionDifficulty($titleSlug: String!) {
    question(titleSlug: $titleSlug) {
      difficulty
    }
  }
`;
