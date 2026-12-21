import { Link } from "react-router-dom";
import { Github } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-line bg-bg-secondary/70 mt-20">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-3">
          <Logo size={24} className="mt-0.5" />
          <div>
            <div className="font-display text-ink font-bold text-sm tracking-tight">SastraCode</div>
            <div className="text-muted text-xs mt-1 max-w-sm leading-relaxed">
              Your coding journey, your playground. Track LeetCode progress and compete with friends.
            </div>
          </div>
        </div>
        <div className="flex items-center flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-muted">
          <Link to="/dashboard" className="hover:text-accent transition-colors">
            Dashboard
          </Link>
          <Link to="/users" className="hover:text-accent transition-colors">
            Directory
          </Link>
          <Link to="/rooms" className="hover:text-accent transition-colors">
            Rooms
          </Link>
          <a
            href="https://github.com/Irfan-IQ/leetcode"
            target="_blank"
            rel="noreferrer"
            className="hover:text-accent inline-flex items-center gap-1.5 transition-colors"
          >
            <Github size={13} /> Source
          </a>
          <span className="text-subtle font-normal">© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
