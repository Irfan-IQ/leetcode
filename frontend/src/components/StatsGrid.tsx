import { Trophy, Target, Flame, Globe2 } from "lucide-react";
import { Stats, ContestRanking, Calendar } from "@/lib/types";

function fmt(n: number | null | undefined, suffix = "") {
  if (n === null || n === undefined) return "—";
  return n.toLocaleString() + suffix;
}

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

  const cards = [
    {
      label: "Problems Solved",
      value: solved === null ? "—" : `${solved.toLocaleString()}${total ? ` / ${total.toLocaleString()}` : ""}`,
      icon: Target,
    },
    {
      label: "Acceptance Rate",
      value: rate === null ? "—" : `${rate.toFixed(1)}%`,
      icon: Trophy,
    },
    {
      label: "Current Streak",
      value: calendar?.streak !== null && calendar?.streak !== undefined ? `${calendar.streak} days` : "—",
      icon: Flame,
    },
    {
      label: "Contest Rating",
      value: fmt(contest?.rating ? Math.round(contest.rating) : null),
      icon: Globe2,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="card">
          <div className="flex items-center justify-between">
            <span className="card-title">{c.label}</span>
            <c.icon size={18} className="text-muted" />
          </div>
          <div className="stat-value mt-2">{c.value}</div>
        </div>
      ))}
    </div>
  );
}
