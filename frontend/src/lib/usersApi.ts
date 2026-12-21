import { DashboardPayload } from "./types";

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
  } | null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { cache: "no-store", ...init });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

export const usersApi = {
  list: (q: string, sort: "solved" | "ranking" | "recent") =>
    request<{ users: DirectoryUser[] }>(`/api/users?q=${encodeURIComponent(q)}&sort=${sort}`),
  add: (username: string) =>
    request<{ user: DirectoryUser }>("/api/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username }),
    }),
  get: (id: string) => request<{ user: DirectoryUser }>(`/api/users/${id}`),
  dashboard: (id: string) => request<DashboardPayload>(`/api/users/${id}/dashboard`),
  sync: (id: string) =>
    request<{ ok: boolean; error?: string; partial: string[] }>(`/api/users/${id}/sync`, {
      method: "POST",
    }),
  remove: (id: string) => request<{ ok: true }>(`/api/users/${id}`, { method: "DELETE" }),
};
