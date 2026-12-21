import { Link } from "react-router-dom";
import { Github } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-line/70 bg-panel/40 mt-16">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-3">
          <Logo size={20} />
          <div>
            <div className="text-white font-semibold text-sm">SastraCode</div>
            <div className="text-muted text-xs mt-0.5 max-w-sm">
              LeetCode analytics for individuals and friends. Public profile data, your private directory.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-5 text-xs text-muted">
          <Link to="/users" className="hover:text-white">
            Directory
          </Link>
          <Link to="/dashboard" className="hover:text-white">
            Dashboard
          </Link>
          <a
            href="https://github.com/Irfan-IQ/leetcode"
            target="_blank"
            rel="noreferrer"
            className="hover:text-white inline-flex items-center gap-1"
          >
            <Github size={12} /> Source
          </a>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
