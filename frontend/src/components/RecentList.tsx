import { ExternalLink } from "lucide-react";
import { RecentSubmission } from "@/lib/types";

const DIFF_CLASS: Record<string, string> = {
  Easy: "bg-easy/15 text-easy",
  Medium: "bg-medium/15 text-medium",
  Hard: "bg-hard/15 text-hard",
};

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diffMs / 60000);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function RecentList({ items }: { items: RecentSubmission[] }) {
  return (
    <div className="card">
      <div className="flex items-end justify-between mb-3">
        <h2 className="card-title">Recent accepted submissions</h2>
        {items.length > 0 && <span className="text-muted text-xs">latest {items.length}</span>}
      </div>
      {items.length === 0 ? (
        <p className="text-muted text-sm">No recent submissions.</p>
      ) : (
        <ul className="divide-y divide-hairline -mx-2">
          {items.map((s) => (
            <li key={s.id} className="px-2 py-2.5 flex items-center gap-3 hover:bg-panel2/40 rounded-md transition">
              <span className={`pill w-16 justify-center ${s.difficulty ? DIFF_CLASS[s.difficulty] : "bg-slate-700/40 text-slate-300"}`}>
                {s.difficulty ?? "?"}
              </span>
              <a
                href={`https://leetcode.com/problems/${s.titleSlug}/`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 text-slate-200 hover:text-accent truncate inline-flex items-center gap-1 transition"
              >
                {s.title}
                <ExternalLink size={11} className="text-subtle" />
              </a>
              <span className="text-muted text-xs tabular-nums">{timeAgo(s.submittedAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
