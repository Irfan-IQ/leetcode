import { ExternalLink } from "lucide-react";
import { RecentSubmission } from "@/lib/types";

const DIFF_CLASS: Record<string, string> = {
  Easy: "bg-easy/12 text-easy border border-easy/20",
  Medium: "bg-medium/12 text-medium border border-medium/20",
  Hard: "bg-hard/12 text-hard border border-hard/20",
};

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diffMs / 60000);
  if (m < 1) return "just now";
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
      <div className="flex items-end justify-between mb-4">
        <h2 className="card-title">Recent accepted submissions</h2>
        {items.length > 0 && (
          <span className="text-subtle text-xs font-mono">latest {items.length}</span>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-muted text-sm py-4">No recent submissions recorded yet.</p>
      ) : (
        <ul className="divide-y divide-hairline -mx-2">
          {items.map((s) => (
            <li
              key={s.id}
              className="px-2.5 py-2.5 flex items-center gap-3 hover:bg-elevated/50 rounded-lg transition-colors group"
            >
              <span
                className={`pill w-16 justify-center shrink-0 ${
                  s.difficulty ? DIFF_CLASS[s.difficulty] : "bg-elevated text-muted border border-line"
                }`}
              >
                {s.difficulty ?? "?"}
              </span>
              <a
                href={`https://leetcode.com/problems/${s.titleSlug}/`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 text-sm text-ink/90 group-hover:text-accent truncate inline-flex items-center gap-1.5 transition-colors"
              >
                <span className="truncate">{s.title}</span>
                <ExternalLink size={11} className="text-subtle shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              <span className="text-muted text-xs font-mono tabular-nums shrink-0">
                {timeAgo(s.submittedAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
