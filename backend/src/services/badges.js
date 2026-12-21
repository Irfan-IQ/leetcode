import { gql } from "./graphql/client.js";
import { USER_BADGES_QUERY } from "./graphql/queries/badges.js";

export async function fetchBadges(username) {
  const data = await gql(USER_BADGES_QUERY, { username });
  const list = data.matchedUser?.badges ?? [];
  return list.map((b) => ({
    id: b.id,
    name: b.name,
    displayName: b.displayName ?? b.shortName ?? b.name,
    icon: b.icon ?? null,
    hoverText: b.hoverText ?? null,
    category: b.category ?? null,
    earnedAt: b.creationDate ?? null,
  }));
}
