export interface PlatformUser {
  id: string;
  email: string;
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
}

export interface LeetCodeConnectionDTO {
  id: string;
  platformUserId: string;
  leetcodeUserId: string | null;
  username: string;
  verified: boolean;
  verificationToken: string | null;
  verificationMethod: string | null;
  connectedAt: string;
  verifiedAt: string | null;
  lastSyncedAt: string | null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    cache: "no-store",
    credentials: "include",
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

export const authApi = {
  me: () => request<{ user: PlatformUser | null; leetcodeConnection?: LeetCodeConnectionDTO | null }>("/api/auth/me"),
  register: (body: { displayName: string; email: string; username: string; password: string }) =>
    request<{ user: PlatformUser }>("/api/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (identifier: string, password: string) =>
    request<{ user: PlatformUser }>("/api/auth/login", { method: "POST", body: JSON.stringify({ identifier, password }) }),
  logout: () => request<{ ok: true }>("/api/auth/logout", { method: "POST" }),
  updateProfile: (body: Partial<{ displayName: string; bio: string | null; avatarUrl: string | null; profileVisible: boolean; friendsOpen: boolean }>) =>
    request<{ user: PlatformUser }>("/api/account/profile", { method: "PATCH", body: JSON.stringify(body) }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: true }>("/api/account/password", { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) }),
  previewLeetCode: (username: string) =>
    request<{ profile: { username: string; realName: string | null; avatar: string | null; country: string | null; ranking: number | null } }>(
      `/api/leetcode/preview?username=${encodeURIComponent(username)}`,
    ),
  connectLeetCode: (username: string) =>
    request<{ connection: LeetCodeConnectionDTO }>("/api/leetcode/connect", { method: "POST", body: JSON.stringify({ username }) }),
  issueVerifyToken: () => request<{ token: string; instructions: string }>("/api/leetcode/verify/token", { method: "POST" }),
  verifyLeetCode: () => request<{ verified: boolean; reason?: string }>("/api/leetcode/verify", { method: "POST" }),
  disconnectLeetCode: () => request<{ ok: true }>("/api/leetcode/connect", { method: "DELETE" }),
};
