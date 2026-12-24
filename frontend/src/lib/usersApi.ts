import { http } from "./http";
import type { DashboardPayload } from "./types";

export interface DirectoryUser {
  id: string;
  username: string;
  realName: string | null;
  avatar: string | null;
  country: string | null;
  ranking: number | null;
  reputation: number | null;
  lastSyncedAt: string | null;
  syncStatus: string | null;
  syncError: string | null;
  statistics: {
    totalSolved: number;
    easySolved: number;
    mediumSolved: number;
    hardSolved: number;
    acceptanceRate: number | null;
    contestRating: number | null;
    contestsAttended: number | null;
    globalRanking: number | null;
    topPercentage: number | null;
  } | null;
}

export const usersApi = {
  list: async (q = "", sort: "solved" | "ranking" | "recent" = "solved", signal?: AbortSignal) =>
    (
      await http.get<{ users: DirectoryUser[] }>("/api/users", {
        params: { q: q || undefined, sort },
        signal,
      })
    ).data,

  add: async (username: string) =>
    (await http.post<{ user: DirectoryUser }>("/api/users", { username })).data,

  remove: async (id: string) =>
    (await http.delete<{ ok: true }>(`/api/users/${encodeURIComponent(id)}`)).data,

  sync: async (id: string) =>
    (await http.post<{ ok: boolean; error?: string; partial: string[] }>(`/api/users/${encodeURIComponent(id)}/sync`)).data,

  syncAll: async () =>
    (await http.post<{ total: number; synced: number; failed: number }>("/api/users/sync-all")).data,

  dashboard: async (id: string) =>
    (await http.get<DashboardPayload>(`/api/users/${encodeURIComponent(id)}/dashboard`)).data,
};
