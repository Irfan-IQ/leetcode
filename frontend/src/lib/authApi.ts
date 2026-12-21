import { http } from "./http";

export interface PlatformUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
  profileVisible?: boolean;
  friendsOpen?: boolean;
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

export const authApi = {
  me: async () =>
    (await http.get<{ user: PlatformUser | null; leetcodeConnection?: LeetCodeConnectionDTO | null }>("/api/auth/me")).data,

  register: async (body: { displayName: string; email: string; username: string; password: string }) =>
    (await http.post<{ user: PlatformUser }>("/api/auth/register", body)).data,

  login: async (identifier: string, password: string) =>
    (await http.post<{ user: PlatformUser }>("/api/auth/login", { identifier, password })).data,

  logout: async () => (await http.post<{ ok: true }>("/api/auth/logout")).data,

  forgotPassword: async (email: string) =>
    (await http.post<{ ok: true; message: string; devResetUrl?: string }>("/api/auth/forgot-password", { email })).data,

  resetPassword: async (token: string, newPassword: string) =>
    (await http.post<{ ok: true; message: string }>("/api/auth/reset-password", { token, newPassword })).data,

  updateProfile: async (
    body: Partial<{
      displayName: string;
      bio: string | null;
      avatarUrl: string | null;
      profileVisible: boolean;
      friendsOpen: boolean;
    }>
  ) => (await http.patch<{ user: PlatformUser }>("/api/account/profile", body)).data,

  changePassword: async (currentPassword: string, newPassword: string) =>
    (await http.post<{ ok: true }>("/api/account/password", { currentPassword, newPassword })).data,

  previewLeetCode: async (username: string) =>
    (
      await http.get<{
        profile: {
          username: string;
          realName: string | null;
          avatar: string | null;
          country: string | null;
          ranking: number | null;
        };
      }>("/api/leetcode/preview", { params: { username } })
    ).data,

  connectLeetCode: async (username: string) =>
    (await http.post<{ connection: LeetCodeConnectionDTO }>("/api/leetcode/connect", { username })).data,

  issueVerifyToken: async () =>
    (await http.post<{ token: string; instructions: string }>("/api/leetcode/verify/token")).data,

  verifyLeetCode: async () =>
    (await http.post<{ verified: boolean; reason?: string }>("/api/leetcode/verify")).data,

  disconnectLeetCode: async () =>
    (await http.delete<{ ok: true }>("/api/leetcode/connect")).data,
};
