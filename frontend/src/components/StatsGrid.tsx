import { Trophy, Target, Flame, Globe2, type LucideIcon } from "lucide-react";
import { Stats, ContestRanking, Calendar } from "@/lib/types";
import { CountUp, Stagger, StaggerItem } from "./Motion";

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
  const streak = calendar?.streak ?? null;
  const contestRating = contest?.rating ? Math.round(contest.rating) : null;

  const cards: Array<{
    label: string;
    value: number | null;
    decimals?: number;
    suffix?: string;
    sub?: string;
    icon: LucideIcon;
    tone?: string;
    iconBg?: string;
  }> = [
    {
      label: "Problems solved",
      value: solved,
      sub: solved !== null && total ? `of ${total.toLocaleString()}` : undefined,
      icon: Target,
      tone: "text-accent",
      iconBg: "bg-accent/10 border-accent/20 text-accent",
    },
    {
      label: "Acceptance rate",
      value: rate,
      decimals: 1,
      suffix: "%",
      sub: "accepted / submitted",
      icon: Trophy,
      iconBg: "bg-emerald2/10 border-emerald2/20 text-emerald2",
    },
    {
      label: "Current streak",
      value: streak,
      sub: streak ? "days active" : undefined,
      icon: Flame,
      tone: "text-warning",
      iconBg: "bg-warning/10 border-warning/20 text-warning",
    },
    {
      label: "Contest rating",
      value: contestRating,
      sub: contest?.attended ? `${contest.attended} contests` : undefined,
      icon: Globe2,
      iconBg: "bg-elevated border-line-strong text-ink/80",
    },
  ];

  return (
    <Stagger className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {cards.map((c) => (
        <StaggerItem key={c.label}>
          <div className="card hover-lift h-full">
            <div className="flex items-center justify-between gap-2">
              <span className="card-title">{c.label}</span>
              <span className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${c.iconBg}`}>
                <c.icon size={13} />
              </span>
            </div>
            <div className={`stat-value mt-3 ${c.tone ?? "text-ink"}`}>
              {c.value === null ? (
                "—"
              ) : (
                <CountUp value={c.value} decimals={c.decimals ?? 0} suffix={c.suffix ?? ""} />
              )}
            </div>
            {c.sub && <div className="text-muted text-xs mt-1">{c.sub}</div>}
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
