import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Flame, Trophy, Target, ExternalLink, AlertCircle, type LucideIcon } from "lucide-react";
import { fetchDeveloperByUsername, type DeveloperProfileDTO } from "@/lib/api";

export function DeveloperProfilePage() {
  const { username = "" } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<DeveloperProfileDTO | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!username) return;
    setError(null);
    setProfile(null);
    fetchDeveloperByUsername(username)
      .then(setProfile)
      .catch((e) => setError(e instanceof Error ? e.message : "load failed"));
  }, [username]);

  if (error) {
    return (
      <main className="max-w-4xl mx-auto p-4 md:p-6">
        <div className="card text-red-400 flex items-center gap-2">
          <AlertCircle size={16} /> {error}
        </div>
      </main>
    );
  }
  if (!profile) {
    return (
      <main className="max-w-4xl mx-auto p-4 md:p-6">
        <div className="card animate-pulse h-48" />
      </main>
    );
  }

  const s = profile.leetcode?.stats;

  return (
    <main className="max-w-4xl mx-auto p-4 md:p-6 space-y-6">
      <div className="card flex gap-5 items-center">
        {profile.avatarUrl ? (
          <img src={profile.avatarUrl} alt={profile.username} className="w-24 h-24 rounded-2xl border border-line object-cover" />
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
              LeetCode:{" "}
              <a
                className="text-accent hover:underline"
                href={`https://leetcode.com/u/${profile.leetcode.username}/`}
                target="_blank"
                rel="noreferrer"
              >
                @{profile.leetcode.username} <ExternalLink size={12} className="inline" />
              </a>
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
        <h2 className="card-title mb-3">Competitions</h2>
        <div className="grid grid-cols-4 gap-4">
          <KV label="Total" value={profile.matches.total.toString()} />
          <KV label="Won" value={profile.matches.won.toString()} />
          <KV label="Lost" value={profile.matches.lost.toString()} />
          <KV label="Win rate" value={profile.matches.winRate !== null ? `${profile.matches.winRate}%` : "—"} />
        </div>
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
  icon: LucideIcon;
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
