"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { BadgeCheck, Flame, Trophy, Target, ExternalLink, AlertCircle } from "lucide-react";

interface DeveloperProfile {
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

export default function DeveloperProfilePage() {
  const params = useParams<{ username: string }>();
  const [profile, setProfile] = useState<DeveloperProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`/api/developers/by-username/${encodeURIComponent(params.username)}`, { credentials: "include" });
        if (!r.ok) throw new Error((await r.json()).error || "load failed");
        const d = await r.json();
        setProfile(d.profile);
      } catch (e) {
        setError(e instanceof Error ? e.message : "load failed");
      }
    })();
  }, [params.username]);

  if (error) {
    return (
      <main className="max-w-4xl mx-auto p-4 md:p-6">
        <div className="card text-red-400 flex items-center gap-2"><AlertCircle size={16} /> {error}</div>
      </main>
    );
  }
  if (!profile) return <main className="max-w-4xl mx-auto p-4 md:p-6"><div className="card animate-pulse h-48" /></main>;

  const s = profile.leetcode?.stats;

  return (
    <main className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
      <div className="card flex gap-5 items-center">
        {profile.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.avatarUrl} alt={profile.username} className="w-24 h-24 rounded-2xl border border-line" />
        ) : (
          <div className="w-24 h-24 rounded-2xl bg-accent/10 text-accent flex items-center justify-center text-3xl font-semibold">
            {profile.displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-white text-2xl font-semibold truncate">{profile.displayName}</h1>
            <span className="text-muted">@{profile.username}</span>
          </div>
          {profile.leetcode && (
            <div className="text-muted text-sm mt-1 inline-flex items-center gap-2">
              LeetCode: <Link className="text-accent" href={`https://leetcode.com/u/${profile.leetcode.username}/`} target="_blank" rel="noreferrer">
                @{profile.leetcode.username} <ExternalLink size={12} className="inline" />
              </Link>
              {profile.leetcode.verified ? (
                <span className="pill bg-accent/15 text-accent"><BadgeCheck size={12} /> Verified</span>
              ) : (
                <span className="pill bg-amber-500/15 text-amber-400">Unverified</span>
              )}
            </div>
          )}
          {profile.bio && <p className="text-muted text-sm mt-2">{profile.bio}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Level" value={profile.level} tone="text-gold" icon={Trophy} />
        <Stat label="XP" value={profile.xp.toLocaleString()} icon={Target} />
        <Stat label="Rating" value={profile.rating.toString()} icon={Trophy} />
        <Stat label="Streak" value={`${profile.streakCurrent}d`} icon={Flame} sub={`best ${profile.streakLongest}`} />
      </div>

      {s ? (
        <div className="card">
          <h2 className="card-title mb-3">LeetCode statistics</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KV label="Solved" value={s.totalSolved.toLocaleString()} />
            <KV label="Easy" value={s.easySolved.toString()} tone="text-easy" />
            <KV label="Medium" value={s.mediumSolved.toString()} tone="text-medium" />
            <KV label="Hard" value={s.hardSolved.toString()} tone="text-hard" />
            <KV label="Acceptance" value={s.acceptanceRate !== null ? `${s.acceptanceRate.toFixed(1)}%` : "—"} />
            <KV label="Global rank" value={s.ranking !== null ? `#${s.ranking.toLocaleString()}` : "—"} />
            <KV label="Contest rating" value={s.contestRating !== null ? Math.round(s.contestRating).toLocaleString() : "—"} />
          </div>
        </div>
      ) : profile.leetcode ? (
        <div className="card text-muted text-sm">Statistics syncing…</div>
      ) : (
        <div className="card text-muted text-sm">This developer hasn&apos;t connected a LeetCode profile yet.</div>
      )}

      <div className="card">
        <h2 className="card-title mb-3">Matches</h2>
        <div className="grid grid-cols-4 gap-4">
          <KV label="Total" value={profile.matches.total.toString()} />
          <KV label="Won" value={profile.matches.won.toString()} />
          <KV label="Lost" value={profile.matches.lost.toString()} />
          <KV label="Win rate" value={profile.matches.winRate !== null ? `${profile.matches.winRate}%` : "—"} />
        </div>
        <p className="text-muted text-xs mt-3">Matches, achievements and recent history arrive in Phase 3D.</p>
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  sub,
  tone = "text-white",
  icon: Icon,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <span className="card-title">{label}</span>
        <Icon size={14} className="text-muted" />
      </div>
      <div className={`text-2xl font-semibold mt-2 ${tone}`}>{value}</div>
      {sub && <div className="text-muted text-xs mt-1">{sub}</div>}
    </div>
  );
}

function KV({ label, value, tone = "text-white" }: { label: string; value: string; tone?: string }) {
  return (
    <div>
      <div className={`text-lg font-semibold ${tone}`}>{value}</div>
      <div className="text-muted text-xs">{label}</div>
    </div>
  );
}
