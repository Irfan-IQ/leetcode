import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
import { EASE_OBSIDIAN } from "./Motion";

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
    <nav className="sticky top-0 z-30 border-b border-line bg-bg/75 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to={user ? "/dashboard" : "/"}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <Logo size={26} className="transition-transform duration-200 group-hover:scale-105" />
          <span className="font-display text-ink font-semibold tracking-tight text-[16px]">
            SastraCode
          </span>
        </Link>

        {loading ? (
          <div className="h-9 w-28 rounded-lg skeleton" />
        ) : user ? (
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1 p-1 rounded-xl border border-line bg-bg-secondary/70">
              {links.map((l) => {
                const active = pathname === l.to || pathname.startsWith(l.to + "/");
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`relative px-3 h-8 inline-flex items-center gap-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                      active ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-elevated border border-line-strong"
                      />
                    )}
                    <l.icon
                      size={14}
                      className={`relative z-10 ${active ? "text-accent" : ""}`}
                    />
                    <span className="relative z-10 hidden sm:inline">{l.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="relative ml-1" ref={menuRef}>
              <button
                onClick={() => setMenu((m) => !m)}
                className="h-10 pl-1.5 pr-2.5 inline-flex items-center gap-2 rounded-xl border border-transparent hover:border-line hover:bg-panel/80 transition-all"
                aria-expanded={menu}
                aria-label="Account menu"
              >
                <Avatar user={user} size={28} />
                <span className="text-ink text-sm font-medium hidden md:inline max-w-[120px] truncate">
                  {user.displayName}
                </span>
                <ChevronDown
                  size={14}
                  className={`text-muted transition-transform duration-200 ${menu ? "rotate-180" : ""}`}
                />
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.16, ease: EASE_OBSIDIAN }}
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-line-strong bg-elevated/95 backdrop-blur-xl shadow-pop overflow-hidden"
                  >
                    <div className="px-3.5 py-3 border-b border-hairline">
                      <div className="text-ink text-sm font-semibold truncate">{user.displayName}</div>
                      <div className="text-muted text-xs truncate font-mono mt-0.5">@{user.username}</div>
                    </div>
                    <div className="p-1.5 space-y-0.5">
                      <MenuLink to={`/u/${user.username}`} icon={UserIcon} onClick={() => setMenu(false)}>
                        Profile
                      </MenuLink>
                      <MenuLink to="/settings" icon={Settings} onClick={() => setMenu(false)}>
                        Settings
                      </MenuLink>
                    </div>
                    <div className="p-1.5 border-t border-hairline">
                      <button
                        onClick={doLogout}
                        className="w-full text-left px-3 py-2 rounded-lg text-sm text-muted hover:text-danger hover:bg-danger/10 inline-flex items-center gap-2 transition-colors"
                      >
                        <LogOut size={14} /> Sign out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm">
            <Link
              to="/users"
              className="text-muted hover:text-ink px-3 py-2 rounded-lg hover:bg-panel/70 transition-colors hidden sm:inline"
            >
              Directory
            </Link>
            <Link
              to="/login"
              className="text-muted hover:text-ink px-3 py-2 rounded-lg hover:bg-panel/70 transition-colors"
            >
              Log in
            </Link>
            <Link to="/register" className="btn-primary py-2">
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
      className="px-3 py-2 rounded-lg text-sm text-ink/90 hover:text-ink hover:bg-panel/90 inline-flex items-center gap-2.5 w-full transition-colors"
    >
      <Icon size={14} className="text-muted" />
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
        className="rounded-full object-cover border border-line-strong"
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-accent-grad text-[#080B0A] flex items-center justify-center text-xs font-bold shadow-sm"
    >
      {user.displayName.charAt(0).toUpperCase()}
    </div>
  );
}
