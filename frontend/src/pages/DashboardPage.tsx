import { Link } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Flame,
  Link2,
  Loader2,
  RefreshCw,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/authContext";
import { usersApi } from "@/lib/usersApi";
import { authApi } from "@/lib/authApi";
import type { DashboardPayload } from "@/lib/types";
import { ProfileCard } from "@/components/ProfileCard";
import { StatsGrid } from "@/components/StatsGrid";
import { DifficultyChart } from "@/components/DifficultyChart";
import { Heatmap } from "@/components/Heatmap";
import { RecentList } from "@/components/RecentList";
import { ContestCard } from "@/components/ContestCard";
import { BadgesCard } from "@/components/BadgesCard";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { useToast } from "@/components/Toast";

export function DashboardPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { user, leetcodeConnection, refresh } = useAuth();
  const toast = useToast();
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const load = useCallback(async () => {
    if (!leetcodeConnection?.leetcodeUserId) return;
    setLoadError(null);
    try {
      const d = await usersApi.dashboard(leetcodeConnection.leetcodeUserId);
      setData(d);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "load failed");
    }
  }, [leetcodeConnection?.leetcodeUserId]);

  useEffect(() => {
    load();
  }, [load]);

  async function sync() {
    if (!leetcodeConnection?.leetcodeUserId) return;
    setSyncing(true);
    try {
      await usersApi.sync(leetcodeConnection.leetcodeUserId);
      await refresh();
      await load();
      toast.success("Synced");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "sync failed");
    } finally {
      setSyncing(false);
    }
  }

  async function reconnect() {
    if (!leetcodeConnection?.username) return;
    setSyncing(true);
    try {
      await authApi.connectLeetCode(leetcodeConnection.username);
      await refresh();
      setLoadError(null);
      toast.success(`Reconnected @${leetcodeConnection.username}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "reconnect failed");
    } finally {
      setSyncing(false);
    }
  }

  if (!leetcodeConnection) return <ConnectCTA />;

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <PageHeader
        eyebrow={`Welcome, ${user?.displayName}`}
        title="Your dashboard"
        subtitle={
          <>
            Connected to{" "}
            <Link to={`/users/${leetcodeConnection.leetcodeUserId}`} className="text-accent hover:underline">
              @{leetcodeConnection.username}
            </Link>
          </>
        }
        actions={
          <>
            <button onClick={sync} disabled={syncing} className="btn-ghost">
              {syncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Sync
            </button>
            <Link to={`/users/${leetcodeConnection.leetcodeUserId}`} className="btn-ghost">
              Open profile <ArrowUpRight size={12} />
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <PlatformMetric
          icon={Trophy}
          label="Level"
          value={user?.level ?? "Bronze"}
          bg="bg-yellow/35 border-yellow/60"
          iconBg="bg-yellow text-ink"
        />
        <PlatformMetric
          icon={Target}
          label="XP"
          value={user?.xp.toLocaleString() ?? "0"}
          sub="total earned"
          bg="bg-accent/10 border-accent/25"
          iconBg="bg-accent text-white"
        />
        <PlatformMetric
          icon={Flame}
          label="Streak"
          value={`${user?.streakCurrent ?? 0}`}
          sub={`best ${user?.streakLongest ?? 0} days`}
          bg="bg-pink/30 border-pink/60"
          iconBg="bg-pink text-ink"
        />
      </div>

      {loadError ? (
        <div className="card flex items-center justify-between gap-4 flex-wrap">
          <div className="text-danger text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            <span>
              {/user not found/i.test(loadError)
                ? `Profile @${leetcodeConnection.username} is missing from the directory.`
                : loadError}
            </span>
          </div>
          {/user not found/i.test(loadError) && (
            <button onClick={reconnect} disabled={syncing} className="btn-primary text-xs py-1.5 px-3">
              {syncing ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
              Reconnect @{leetcodeConnection.username}
            </button>
          )}
        </div>
      ) : !data ? (
        <div className="space-y-4">
          <div className="skeleton h-28 rounded-xl" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-28 rounded-xl" />
            ))}
          </div>
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 skeleton h-60 rounded-xl" />
            <div className="skeleton h-60 rounded-xl" />
          </div>
        </div>
      ) : (
        <>
          <ProfileCard profile={data.profile} />
          <div>
            <SectionTitle>LeetCode statistics</SectionTitle>
            <StatsGrid stats={data.stats} contest={data.contest} calendar={data.calendar} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Heatmap calendar={data.calendar} />
            </div>
            <DifficultyChart stats={data.stats} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <RecentList items={data.recent} />
            </div>
            <ContestCard contest={data.contest} />
          </div>
          <BadgesCard badges={data.badges} />
        </>
      )}
    </main>
  );
}

function PlatformMetric({
  icon: Icon,
  label,
  value,
  sub,
  bg = "bg-panel border-line",
  iconBg = "bg-bg-secondary text-ink",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  bg?: string;
  iconBg?: string;
}) {
  return (
    <div className={`card hover-lift border ${bg}`}>
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-[0.11em] text-ink/70 font-bold">{label}</span>
        <span className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-sm ${iconBg}`}>
          <Icon size={15} />
        </span>
      </div>
      <div className="font-display text-2xl font-bold text-ink mt-3 tracking-tight">{value}</div>
      {sub && <div className="text-ink/65 text-xs font-medium mt-1">{sub}</div>}
    </div>
  );
}

function ConnectCTA() {
  return (
    <main className="max-w-3xl mx-auto px-4 md:px-6 py-16">
      <div className="card text-center py-14 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-[300px] h-[300px] rounded-full bg-accent/10 blur-3xl" aria-hidden />
        <div className="w-14 h-14 mx-auto rounded-2xl bg-accent/10 text-accent flex items-center justify-center">
          <Link2 size={26} />
        </div>
        <h2 className="text-ink text-2xl font-bold mt-5 tracking-tight">Connect your LeetCode profile</h2>
        <p className="text-muted text-sm mt-2 max-w-md mx-auto">
          Unlock your personal dashboard, heatmap, and difficulty analytics by linking a public LeetCode profile.
        </p>
        <Link to="/onboarding/connect" className="btn-primary mt-6 inline-flex">
          Connect LeetCode <ArrowUpRight size={14} />
        </Link>
      </div>
    </main>
  );
}
