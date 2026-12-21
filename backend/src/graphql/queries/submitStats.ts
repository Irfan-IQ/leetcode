export const SUBMIT_STATS_QUERY = /* GraphQL */ `
  query userProblemsSolved($username: String!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      submitStats {
        acSubmissionNum {
          difficulty
          count
          submissions
        }
        totalSubmissionNum {
          difficulty
          count
          submissions
        }
      }
    }
  }
`;

export interface DifficultyCount {
  difficulty: "All" | "Easy" | "Medium" | "Hard";
  count: number;
  submissions?: number;
}

export interface SubmitStatsRaw {
  allQuestionsCount: Array<{ difficulty: string; count: number }>;
  matchedUser: {
    submitStats: {
      acSubmissionNum: DifficultyCount[];
      totalSubmissionNum: DifficultyCount[];
    };
  } | null;
}
