"use client";
import { useMemo } from "react";
import { Calendar } from "@/lib/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function intensity(count: number): string {
  if (count <= 0) return "#1f2937";
  if (count < 2) return "#14532d";
  if (count < 5) return "#166534";
  if (count < 10) return "#15803d";
  if (count < 20) return "#22c55e";
  return "#86efac";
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

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h2 className="card-title">Submission Activity</h2>
        <div className="text-sm text-muted">
          {totalLast365.toLocaleString()} submissions · last year
          {calendar?.totalActiveDays !== null && calendar?.totalActiveDays !== undefined
            ? ` · ${calendar.totalActiveDays} active days all-time`
            : ""}
        </div>
      </div>
      <div className="overflow-x-auto">
        <div className="inline-block">
          <div className="grid grid-flow-col auto-cols-min gap-[2px]" style={{ gridTemplateRows: "repeat(7, 10px)" }}>
            {weeks.map((w, wi) => (
              <div key={wi} className="grid grid-rows-7 gap-[2px]">
                {w.map((d) => (
                  <div
                    key={d.date}
                    title={`${d.date}: ${d.count} submission${d.count === 1 ? "" : "s"}`}
                    className="w-[10px] h-[10px] rounded-sm"
                    style={{ background: intensity(d.count) }}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="relative mt-1 h-4 text-[10px] text-muted">
            {monthLabels.map((m) => (
              <span
                key={`${m.col}-${m.label}`}
                className="absolute"
                style={{ left: m.col * 12 }}
              >
                {m.label}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted">
        Less
        {[0, 1, 2, 5, 10, 20].map((n) => (
          <span key={n} className="w-[10px] h-[10px] rounded-sm" style={{ background: intensity(n) }} />
        ))}
        More
      </div>
    </div>
  );
}
