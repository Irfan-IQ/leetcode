import { ExternalLink } from "lucide-react";
import { RecentSubmission } from "@/lib/types";

const DIFF_CLASS: Record<string, string> = {
  Easy: "bg-green-500/15 text-green-400",
  Medium: "bg-amber-500/15 text-amber-400",
  Hard: "bg-red-500/15 text-red-400",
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
      <h2 className="card-title mb-3">Recent Accepted Submissions</h2>
      {items.length === 0 ? (
        <p className="text-muted text-sm">No recent submissions.</p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((s) => (
            <li key={s.id} className="py-2 flex items-center gap-3">
              <span className={`pill ${s.difficulty ? DIFF_CLASS[s.difficulty] : "bg-slate-700/40 text-slate-300"}`}>
                {s.difficulty ?? "?"}
              </span>
              <a
                href={`https://leetcode.com/problems/${s.titleSlug}/`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 text-white hover:text-accent truncate"
              >
                {s.title}
              </a>
              <span className="text-muted text-xs">{timeAgo(s.submittedAt)}</span>
              <ExternalLink size={14} className="text-muted" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
