import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import {
  Users,
  LayoutDashboard,
  Swords,
  LogOut,
  Settings,
  User as UserIcon,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { Logo } from "./Logo";

export function NavBar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenu(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function doLogout() {
    setMenu(false);
    await logout();
    navigate("/login");
  }

  const links = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/users", label: "Directory", icon: Users },
    { to: "/rooms", label: "Rooms", icon: Swords },
  ];

  return (
    <nav className="border-b border-hairline bg-bg/80 backdrop-blur-xl sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between gap-6">
        <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2.5 group">
          <Logo size={22} />
          <span className="text-white font-semibold tracking-tight">SastraCode</span>
        </Link>

        {loading ? (
          <div className="h-8 w-24 rounded-md bg-panel2 animate-pulse" />
        ) : user ? (
          <div className="flex items-center gap-1">
            {links.map((l) => {
              const active = pathname === l.to || pathname.startsWith(l.to + "/");
              return (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`px-3 h-9 inline-flex items-center gap-1.5 rounded-md text-sm transition-colors ${
                    active ? "text-white bg-panel2" : "text-muted hover:text-white hover:bg-panel2/60"
                  }`}
                >
                  <l.icon size={14} />
                  <span className="hidden sm:inline">{l.label}</span>
                </Link>
              );
            })}

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenu((m) => !m)}
                className="h-9 pl-1 pr-2 inline-flex items-center gap-2 rounded-md hover:bg-panel2/60 transition"
              >
                <Avatar user={user} size={28} />
                <span className="text-white text-sm hidden md:inline">{user.displayName}</span>
                <ChevronDown size={14} className="text-muted" />
              </button>
              {menu && (
                <div className="absolute right-0 mt-1.5 w-52 rounded-lg border border-line bg-panel shadow-card overflow-hidden">
                  <div className="px-3 py-2.5 border-b border-hairline">
                    <div className="text-white text-sm font-medium truncate">{user.displayName}</div>
                    <div className="text-muted text-xs truncate">@{user.username}</div>
                  </div>
                  <MenuLink to={`/u/${user.username}`} icon={UserIcon} onClick={() => setMenu(false)}>
                    Profile
                  </MenuLink>
                  <MenuLink to="/settings" icon={Settings} onClick={() => setMenu(false)}>
                    Settings
                  </MenuLink>
                  <button
                    onClick={doLogout}
                    className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:bg-panel2 inline-flex items-center gap-2 border-t border-hairline"
                  >
                    <LogOut size={14} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm">
            <Link to="/users" className="text-muted hover:text-white px-3 py-1.5 hidden sm:inline">
              Directory
            </Link>
            <Link to="/login" className="text-muted hover:text-white px-3 py-1.5">
              Log in
            </Link>
            <Link to="/register" className="btn-primary">
              Get started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}

function MenuLink({
  to,
  icon: Icon,
  children,
  onClick,
}: {
  to: string;
  icon: LucideIcon;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="px-3 py-2 text-sm text-slate-300 hover:bg-panel2 inline-flex items-center gap-2 w-full"
    >
      <Icon size={14} />
      {children}
    </Link>
  );
}

export function Avatar({
  user,
  size = 32,
}: {
  user: { displayName: string; avatarUrl: string | null };
  size?: number;
}) {
  if (user.avatarUrl) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.displayName}
        style={{ width: size, height: size }}
        className="rounded-full object-cover border border-line"
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-gradient-to-br from-accent to-emerald-700 text-black flex items-center justify-center text-xs font-bold"
    >
      {user.displayName.charAt(0).toUpperCase()}
    </div>
  );
}
