import Link from "next/link";
import { Users, Home } from "lucide-react";

export function NavBar() {
  return (
    <nav className="border-b border-line bg-panel/60 backdrop-blur sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
        <Link href="/users" className="text-white font-semibold text-lg">
          LeetCode Analytics
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/" className="text-muted hover:text-white inline-flex items-center gap-1">
            <Home size={14} /> Personal
          </Link>
          <Link href="/users" className="text-muted hover:text-white inline-flex items-center gap-1">
            <Users size={14} /> Directory
          </Link>
        </div>
      </div>
    </nav>
  );
}
