export const USER_BADGES_QUERY = /* GraphQL */ `
  query userBadges($username: String!) {
    matchedUser(username: $username) {
      badges {
        id
        name
        shortName
        displayName
        icon
        hoverText
        medal {
          slug
          config {
            iconGif
            iconGifBackground
          }
        }
        creationDate
        category
      }
      upcomingBadges {
        name
        icon
      }
    }
  }
`;

export interface BadgesRaw {
  matchedUser: {
    badges: Array<{
      id: string;
      name: string;
      shortName: string | null;
      displayName: string | null;
      icon: string | null;
      hoverText: string | null;
      creationDate: string | null;
      category: string | null;
    }> | null;
    upcomingBadges: Array<{ name: string; icon: string | null }> | null;
  } | null;
}
