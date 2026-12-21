export interface Profile {
  username: string;
  realName: string | null;
  avatar: string | null;
  ranking: number | null;
  reputation: number | null;
  country: string | null;
  aboutMe: string | null;
  school: string | null;
  company: string | null;
  jobTitle: string | null;
  githubUrl: string | null;
  twitterUrl: string | null;
  linkedinUrl: string | null;
}

export interface SolvedBreakdown {
  all: number;
  easy: number;
  medium: number;
  hard: number;
}

export interface SubmissionBreakdown {
  all: number;
  easy: number;
  medium: number;
  hard: number;
}

export interface TotalQuestions {
  easy: number;
  medium: number;
  hard: number;
  total: number;
}

export interface Stats {
  solved: SolvedBreakdown;
  submissions: SubmissionBreakdown;
  totals: TotalQuestions;
  acceptanceRate: number | null;
}

export interface CalendarPoint {
  date: string; // YYYY-MM-DD, UTC
  count: number;
}

export interface Calendar {
  totalActiveDays: number | null;
  streak: number | null;
  activeYears: number[] | null;
  points: CalendarPoint[];
}

export interface RecentSubmission {
  id: string;
  title: string;
  titleSlug: string;
  submittedAt: string; // ISO
  difficulty: "Easy" | "Medium" | "Hard" | null;
}

export interface ContestRanking {
  attended: number | null;
  rating: number | null;
  globalRanking: number | null;
  totalParticipants: number | null;
  topPercentage: number | null;
  badge: string | null;
}

export interface Badge {
  id: string;
  name: string;
  displayName: string | null;
  icon: string | null;
  hoverText: string | null;
  category: string | null;
  earnedAt: string | null;
}

export interface DashboardPayload {
  username: string;
  fetchedAt: string;
  profile: Profile | null;
  stats: Stats | null;
  calendar: Calendar | null;
  recent: RecentSubmission[];
  contest: ContestRanking | null;
  badges: Badge[];
  unavailable: string[];
}
