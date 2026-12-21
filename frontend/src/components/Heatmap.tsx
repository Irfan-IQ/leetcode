import { useMemo } from "react";
import { Calendar } from "@/lib/types";
import { CountUp } from "./Motion";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

function intensity(count: number): string {
  if (count <= 0) return "#F2EFE4";
  if (count < 2) return "#DCF5A8";
  if (count < 5) return "#B9ED55";
  if (count < 10) return "#66C9F5";
  if (count < 20) return "#9E88F9";
  return "#7357F6";
}

export function Heatmap({ calendar }: { calendar: Calendar | null }) {
  const { weeks, monthLabels, totalLast365 } = useMemo(() => {
    const map = new Map<string, number>();
    (calendar?.points ?? []).forEach((p) => map.set(p.date, p.count));

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const end = new Date(today);
    const dayOfWeek = end.getUTCDay();
    const start = new Date(end);
    start.setUTCDate(end.getUTCDate() - 52 * 7 - dayOfWeek);

    const days: { date: string; count: number }[] = [];
    const cur = new Date(start);
    while (cur <= end) {
      const iso = cur.toISOString().slice(0, 10);
      days.push({ date: iso, count: map.get(iso) ?? 0 });
      cur.setUTCDate(cur.getUTCDate() + 1);
    }

    const weeks: { date: string; count: number }[][] = [];
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

    const monthLabels: { col: number; label: string }[] = [];
    let lastMonth = -1;
    weeks.forEach((w, idx) => {
      const first = new Date(w[0].date + "T00:00:00Z");
      const m = first.getUTCMonth();
      if (m !== lastMonth) {
        monthLabels.push({ col: idx, label: MONTHS[m] });
        lastMonth = m;
      }
    });

    const totalLast365 = days.reduce((a, d) => a + d.count, 0);
    return { weeks, monthLabels, totalLast365 };
  }, [calendar]);

  const cell = 11;
  const gap = 3;

  return (
    <div className="card h-full flex flex-col justify-between">
      <div className="flex items-end justify-between mb-5 flex-wrap gap-2">
        <div>
          <span className="card-title">Submission activity</span>
          <div className="stat-value mt-1.5">
            <CountUp value={totalLast365} />
          </div>
          <div className="text-muted text-xs mt-0.5">submissions in the last year</div>
        </div>
        {calendar?.totalActiveDays !== null && calendar?.totalActiveDays !== undefined && (
          <div className="text-right">
            <div className="text-subtle text-xs">Active days</div>
            <div className="text-ink text-sm font-bold font-mono">
              {calendar.totalActiveDays}
            </div>
          </div>
        )}
      </div>

      <div className="overflow-x-auto -mx-1 px-1 pb-1">
        <div className="inline-flex gap-2">
          <div className="flex flex-col pt-[18px]" style={{ gap }}>
            {DAY_LABELS.map((d, i) => (
              <div key={i} className="text-[10px] text-subtle font-medium leading-none" style={{ height: cell }}>
                {d}
              </div>
            ))}
          </div>
          <div>
            <div className="relative h-4 text-[10px] text-subtle font-medium mb-1">
              {monthLabels.map((m) => (
                <span key={`${m.col}-${m.label}`} className="absolute" style={{ left: m.col * (cell + gap) }}>
                  {m.label}
                </span>
              ))}
            </div>
            <div className="flex" style={{ gap }}>
              {weeks.map((w, wi) => (
                <div key={wi} className="flex flex-col" style={{ gap }}>
                  {w.map((d) => (
                    <div
                      key={d.date}
                      title={`${d.date}: ${d.count} submission${d.count === 1 ? "" : "s"}`}
                      className="rounded-[3px] transition-transform duration-150 hover:scale-125 hover:ring-2 hover:ring-accent/50"
                      style={{ width: cell, height: cell, background: intensity(d.count) }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[11px] text-muted font-medium">
        <span>Less</span>
        {[0, 1, 2, 5, 10, 20].map((n) => (
          <span key={n} className="rounded-[3px]" style={{ width: 11, height: 11, background: intensity(n) }} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
