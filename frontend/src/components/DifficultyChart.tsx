"use client";
import { ResponsiveContainer, RadialBar, RadialBarChart, PolarAngleAxis, Legend } from "recharts";
import { Stats } from "@/lib/types";

export function DifficultyChart({ stats }: { stats: Stats | null }) {
  if (!stats) {
    return <div className="card"><p className="text-muted">Stats unavailable.</p></div>;
  }
  const rows = [
    { name: "Hard", value: stats.solved.hard, total: stats.totals.hard, fill: "#ef4444" },
    { name: "Medium", value: stats.solved.medium, total: stats.totals.medium, fill: "#f59e0b" },
    { name: "Easy", value: stats.solved.easy, total: stats.totals.easy, fill: "#22c55e" },
  ].map((r) => ({ ...r, pct: r.total > 0 ? Math.min(100, (r.value / r.total) * 100) : 0 }));

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-2">
        <h2 className="card-title">Difficulty Distribution</h2>
        <span className="text-muted text-sm">{stats.solved.all.toLocaleString()} solved</span>
      </div>
      <div className="h-64">
        <ResponsiveContainer>
          <RadialBarChart innerRadius="30%" outerRadius="100%" data={rows} startAngle={90} endAngle={-270}>
            <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
            <RadialBar dataKey="pct" background={{ fill: "#1f2937" }} cornerRadius={8} />
            <Legend iconType="circle" wrapperStyle={{ color: "#94a3b8" }} />
          </RadialBarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-3 gap-3 mt-4 text-sm">
        {rows.map((r) => (
          <div key={r.name}>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ background: r.fill }} />
              <span className="text-muted">{r.name}</span>
            </div>
            <div className="text-white font-medium">
              {r.value.toLocaleString()} <span className="text-muted">/ {r.total.toLocaleString()}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
