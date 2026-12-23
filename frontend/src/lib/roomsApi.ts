import { http } from "./http";

export interface RoomOwner {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
}

export interface RoomSummary {
  id: string;
  name: string;
  description: string;
  code: string;
  inviteCode: string;
  inviteUrl: string;
  visibility: "public" | "private";
  maxMembers: number;
  competitionType: "daily" | "weekly" | "both";
  allowLateJoin: boolean;
  allowHistoricalScoring: boolean;
  timezone: string;
  ownerId: string;
  memberCount?: number;
  myRole?: "owner" | "admin" | "member" | null;
  owner?: RoomOwner | null;
  createdAt: string;
}

export interface RoomInvitationItem {
  id: string;
  roomId: string;
  roomName: string;
  roomCode: string;
  visibility: "public" | "private";
  competitionType: "daily" | "weekly" | "both";
  inviter: { username: string; displayName: string } | null;
  createdAt: string | null;
}

export interface RoomMemberItem {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  leetcodeUsername: string | null;
  leetcodeVerified: boolean;
  role: "owner" | "admin" | "member";
  joinedAt: string;
  dailyWins: number;
  weeklyWins: number;
  xp: number;
  level: string;
  rating: number;
}

export interface LeaderboardEntry {
  userId: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  leetcodeUsername: string | null;
  leetcodeVerified: boolean;
  role: string;
  joinedAt: string;
  dailyWins: number;
  weeklyWins: number;
  xp: number;
  level: string;
  rating: number;
  solvedCount: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  lastSolveAt: string | null;
  dataStatus: string;
  dataComplete: boolean;
  lastSyncedAt: string | null;
  rank: number;
}

export interface RoomLeaderboard {
  type: "daily" | "weekly" | "overall";
  periodKey: string;
  timezone: string;
  startsAt: string | null;
  endsAt: string | null;
  entries: LeaderboardEntry[];
}

export interface CompetitionHistoryItem {
  id: string;
  type: "daily" | "weekly";
  periodKey: string;
  timezone: string;
  startsAt: string;
  endsAt: string;
  finalizedAt: string | null;
  winners: Array<{
    userId: string;
    username: string;
    displayName: string;
    solvedCount: number;
    isJointWinner: boolean;
  }>;
  runnerUp: {
    userId: string;
    username: string;
    displayName: string;
    solvedCount: number;
  } | null;
  results: Array<{
    userId: string;
    username: string;
    displayName: string;
    rank: number;
    solvedCount: number;
    easyCount: number;
    mediumCount: number;
    hardCount: number;
    isWinner: boolean;
    isJointWinner: boolean;
  }>;
}

export interface RoomDetailPayload {
  room: RoomSummary;
  members: RoomMemberItem[];
  leaderboards: {
    daily: RoomLeaderboard;
    weekly: RoomLeaderboard;
    overall: RoomLeaderboard;
  };
  history: CompetitionHistoryItem[];
  pendingInvitations: Array<{
    id: string;
    invitee: { id: string; username: string; displayName: string; avatarUrl: string | null } | null;
    createdAt: string | null;
  }>;
}

export interface CreateRoomInput {
  name: string;
  description?: string;
  visibility?: "public" | "private";
  maxMembers?: number;
  competitionType?: "daily" | "weekly" | "both";
  allowLateJoin?: boolean;
  allowHistoricalScoring?: boolean;
  timezone?: string;
}

export interface InvitePreviewPayload {
  id: string;
  name: string;
  description: string;
  visibility: "public" | "private";
  competitionType: "daily" | "weekly" | "both";
  maxMembers: number;
  memberCount: number;
  allowLateJoin: boolean;
  timezone: string;
  isMember: boolean;
  isFull: boolean;
  owner: RoomOwner | null;
}

export const roomsApi = {
  list: async () =>
    (
      await http.get<{
        owned: RoomSummary[];
        joined: RoomSummary[];
        discover: RoomSummary[];
        invitations: RoomInvitationItem[];
      }>("/api/rooms")
    ).data,

  create: async (input: CreateRoomInput) =>
    (await http.post<{ room: RoomSummary }>("/api/rooms", input)).data,

  detail: async (id: string) =>
    (await http.get<RoomDetailPayload>(`/api/rooms/${encodeURIComponent(id)}`)).data,

  update: async (id: string, input: Partial<CreateRoomInput>) =>
    (await http.patch<{ room: RoomSummary }>(`/api/rooms/${encodeURIComponent(id)}`, input)).data,

  remove: async (id: string) =>
    (await http.delete<{ ok: true }>(`/api/rooms/${encodeURIComponent(id)}`)).data,

  leave: async (id: string) =>
    (await http.post<{ ok: true }>(`/api/rooms/${encodeURIComponent(id)}/leave`)).data,

  removeMember: async (roomId: string, userId: string) =>
    (await http.delete<{ ok: true }>(`/api/rooms/${encodeURIComponent(roomId)}/members/${encodeURIComponent(userId)}`)).data,

  invite: async (roomId: string, username: string) =>
    (await http.post(`/api/rooms/${encodeURIComponent(roomId)}/invite`, { username })).data,

  revokeInvitation: async (roomId: string, inviteId: string) =>
    (await http.delete<{ ok: true }>(`/api/rooms/${encodeURIComponent(roomId)}/invitations/${encodeURIComponent(inviteId)}`)).data,

  rotateInvite: async (roomId: string) =>
    (await http.post<{ room: RoomSummary }>(`/api/rooms/${encodeURIComponent(roomId)}/rotate-invite`)).data,

  respondInvitation: async (inviteId: string, action: "accept" | "decline") =>
    (await http.post<{ ok: true; status: string; roomId?: string }>(`/api/rooms/invitations/${encodeURIComponent(inviteId)}/respond`, { action })).data,

  previewInvite: async (inviteCode: string) =>
    (await http.get<{ room: InvitePreviewPayload }>(`/api/rooms/join/${encodeURIComponent(inviteCode)}`)).data,

  joinByInvite: async (inviteCode: string) =>
    (await http.post<{ alreadyMember: boolean; roomId: string }>(`/api/rooms/join/${encodeURIComponent(inviteCode)}`)).data,

  joinByCode: async (code: string) =>
    (await http.post<{ alreadyMember: boolean; roomId: string }>("/api/rooms/join-code", { code })).data,

  transferOwnership: async (roomId: string, userId: string) =>
    (await http.post<{ ok: true }>(`/api/rooms/${encodeURIComponent(roomId)}/transfer-ownership`, { userId })).data,

  sync: async (roomId: string) =>
    (await http.post<{ total: number; synced: number; failed: number }>(`/api/rooms/${encodeURIComponent(roomId)}/sync`)).data,
};
