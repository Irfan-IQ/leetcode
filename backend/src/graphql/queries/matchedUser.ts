export const MATCHED_USER_QUERY = /* GraphQL */ `
  query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      githubUrl
      twitterUrl
      linkedinUrl
      profile {
        realName
        userAvatar
        ranking
        reputation
        countryName
        aboutMe
        school
        company
        jobTitle
      }
    }
  }
`;

export interface MatchedUserRaw {
  matchedUser: {
    username: string;
    githubUrl: string | null;
    twitterUrl: string | null;
    linkedinUrl: string | null;
    profile: {
      realName: string | null;
      userAvatar: string | null;
      ranking: number | null;
      reputation: number | null;
      countryName: string | null;
      aboutMe: string | null;
      school: string | null;
      company: string | null;
      jobTitle: string | null;
    } | null;
  } | null;
}
