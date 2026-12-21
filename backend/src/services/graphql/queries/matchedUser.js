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
