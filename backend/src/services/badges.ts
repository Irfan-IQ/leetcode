import { gql } from "../graphql/client";
import { USER_BADGES_QUERY, BadgesRaw } from "../graphql/queries/badges";
import { Badge } from "../types";

export async function fetchBadges(username: string): Promise<Badge[]> {
  const data = await gql<BadgesRaw>(USER_BADGES_QUERY, { username });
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
