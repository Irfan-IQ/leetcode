import { Trophy, Target, Flame, Globe2, type LucideIcon } from "lucide-react";
import { Stats, ContestRanking, Calendar } from "@/lib/types";

export function StatsGrid({
  stats,
  contest,
  calendar,
}: {
  stats: Stats | null;
  contest: ContestRanking | null;
  calendar: Calendar | null;
}) {
  const solved = stats?.solved.all ?? null;
  const total = stats?.totals.total ?? null;
  const rate = stats?.acceptanceRate ?? null;

  const cards: Array<{ label: string; value: string; sub?: string; icon: LucideIcon; tone?: string }> = [
    {
      label: "Problems solved",
      value: solved === null ? "—" : solved.toLocaleString(),
      sub: solved !== null && total ? `of ${total.toLocaleString()}` : undefined,
      icon: Target,
    },
    {
      label: "Acceptance rate",
      value: rate === null ? "—" : `${rate.toFixed(1)}%`,
      sub: "accepted / submitted",
      icon: Trophy,
    },
    {
      label: "Current streak",
      value: calendar?.streak !== null && calendar?.streak !== undefined ? `${calendar.streak}` : "—",
      sub: calendar?.streak ? "days" : undefined,
      icon: Flame,
      tone: "text-orange-400",
    },
    {
      label: "Contest rating",
      value: contest?.rating ? Math.round(contest.rating).toLocaleString() : "—",
      sub: contest?.attended ? `${contest.attended} contests` : undefined,
      icon: Globe2,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c) => (
        <div key={c.label} className="card hover-lift">
          <div className="flex items-center justify-between">
            <span className="card-title">{c.label}</span>
            <c.icon size={14} className={c.tone ?? "text-muted"} />
          </div>
          <div className="stat-value mt-2">{c.value}</div>
          {c.sub && <div className="text-muted text-xs mt-1">{c.sub}</div>}
        </div>
      ))}
    </div>
  );
}
