import { http } from "./http";
import type { DashboardPayload } from "./types";

export async function fetchDashboard(username?: string): Promise<DashboardPayload> {
  const path = username ? `/api/dashboard/${encodeURIComponent(username)}` : "/api/dashboard";
  return (await http.get<DashboardPayload>(path)).data;
}

export async function clearCache(): Promise<void> {
  await http.post("/api/cache/clear");
}

export interface DeveloperProfileDTO {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  xp: number;
  level: string;
  rating: number;
  streakCurrent: number;
  streakLongest: number;
  createdAt: string;
  leetcode: {
    username: string;
    verified: boolean;
    connectedAt: string;
    stats: {
      totalSolved: number;
      easySolved: number;
      mediumSolved: number;
      hardSolved: number;
      acceptanceRate: number | null;
      ranking: number | null;
      contestRating: number | null;
    } | null;
  } | null;
  matches: { total: number; won: number; lost: number; winRate: number | null };
}

export async function fetchDeveloperByUsername(username: string): Promise<DeveloperProfileDTO> {
  const res = await http.get<{ profile: DeveloperProfileDTO }>(
    `/api/developers/by-username/${encodeURIComponent(username)}`
  );
  return res.data.profile;
}
