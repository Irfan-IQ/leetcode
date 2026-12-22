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
    bg: string;
    iconBg: string;
  }> = [
    {
      label: "Problems solved",
      value: solved,
      sub: solved !== null && total ? `of ${total.toLocaleString()}` : undefined,
      icon: Target,
      bg: "bg-lime/30 border-lime/60",
      iconBg: "bg-lime text-ink",
    },
    {
      label: "Acceptance rate",
      value: rate,
      decimals: 1,
      suffix: "%",
      sub: "accepted / submitted",
      icon: Trophy,
      bg: "bg-sky/25 border-sky/50",
      iconBg: "bg-sky text-ink",
    },
    {
      label: "Current streak",
      value: streak,
      sub: streak ? "days active" : undefined,
      icon: Flame,
      bg: "bg-coral/20 border-coral/40",
      iconBg: "bg-coral text-white",
    },
    {
      label: "Contest rating",
      value: contestRating,
      sub: contest?.attended ? `${contest.attended} contests` : undefined,
      icon: Globe2,
      bg: "bg-yellow/30 border-yellow/60",
      iconBg: "bg-yellow text-ink",
    },
  ];

  return (
    <Stagger className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {cards.map((c) => (
        <StaggerItem key={c.label}>
          <div className={`card hover-lift h-full border p-4 sm:p-5 ${c.bg}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-[0.11em] text-ink/70 font-bold">
                {c.label}
              </span>
              <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${c.iconBg}`}>
                <c.icon size={15} />
              </span>
            </div>
            <div className="stat-value mt-3 text-ink">
              {c.value === null ? (
                "—"
              ) : (
                <CountUp value={c.value} decimals={c.decimals ?? 0} suffix={c.suffix ?? ""} />
              )}
            </div>
            {c.sub && <div className="text-ink/65 text-xs font-medium mt-1">{c.sub}</div>}
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
