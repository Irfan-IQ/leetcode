"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Users, Home, LogOut, Settings, Terminal, User as UserIcon } from "lucide-react";
import { useAuth } from "@/lib/authContext";

export function NavBar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  async function doLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <nav className="border-b border-line bg-panel/70 backdrop-blur sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between gap-4">
        <Link href={user ? "/dashboard" : "/"} className="text-white font-semibold text-lg inline-flex items-center gap-2">
          <Terminal size={18} className="text-accent" />
          <span>SastraCode</span>
          <span className="text-muted text-xs font-normal hidden sm:inline">LeetCode analytics</span>
        </Link>

        {loading ? (
          <div className="h-8 w-24 rounded-md bg-panel2 animate-pulse" />
        ) : user ? (
          <div className="flex items-center gap-4 text-sm">
            <Link href="/dashboard" className="text-muted hover:text-white inline-flex items-center gap-1">
              <Home size={14} /> <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <Link href="/users" className="text-muted hover:text-white inline-flex items-center gap-1">
              <Users size={14} /> <span className="hidden sm:inline">Directory</span>
            </Link>
            <Link href={`/u/${user.username}`} className="text-muted hover:text-white inline-flex items-center gap-1">
              <UserIcon size={14} /> <span className="hidden sm:inline">Profile</span>
            </Link>
            <Link href="/settings" className="text-muted hover:text-white inline-flex items-center gap-1">
              <Settings size={14} /> <span className="hidden sm:inline">Settings</span>
            </Link>
            <button onClick={doLogout} className="text-muted hover:text-white inline-flex items-center gap-1">
              <LogOut size={14} /> <span className="hidden sm:inline">Sign out</span>
            </button>
            <div className="h-6 w-px bg-line" />
            <div className="flex items-center gap-2">
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={user.avatarUrl} alt={user.username} className="w-7 h-7 rounded-full" />
              ) : (
                <div className="w-7 h-7 rounded-full bg-accent/20 text-accent flex items-center justify-center text-xs font-semibold">
                  {user.displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-white text-xs hidden md:inline">{user.displayName}</span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-3 text-sm">
            <Link href="/login" className="text-muted hover:text-white">Log in</Link>
            <Link href="/register" className="btn-primary">Create account</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
