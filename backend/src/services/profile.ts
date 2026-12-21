import { gql } from "../graphql/client";
import { MATCHED_USER_QUERY, MatchedUserRaw } from "../graphql/queries/matchedUser";
import { Profile } from "../types";

export async function fetchProfile(username: string): Promise<Profile | null> {
  const data = await gql<MatchedUserRaw>(MATCHED_USER_QUERY, { username });
  const u = data.matchedUser;
  if (!u) return null;
  const p = u.profile;
  return {
    username: u.username,
    realName: p?.realName ?? null,
    avatar: p?.userAvatar ?? null,
    ranking: p?.ranking ?? null,
    reputation: p?.reputation ?? null,
    country: p?.countryName ?? null,
    aboutMe: p?.aboutMe ?? null,
    school: p?.school ?? null,
    company: p?.company ?? null,
    jobTitle: p?.jobTitle ?? null,
    githubUrl: u.githubUrl ?? null,
    twitterUrl: u.twitterUrl ?? null,
    linkedinUrl: u.linkedinUrl ?? null,
  };
}
