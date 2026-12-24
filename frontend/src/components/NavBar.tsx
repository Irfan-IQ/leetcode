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
import { useSocket } from "@/lib/socketContext";
import { roomsApi } from "@/lib/roomsApi";
import { Logo } from "./Logo";
import { EASE_OBSIDIAN } from "./Motion";

export function NavBar() {
  const { user, loading, logout } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menu, setMenu] = useState(false);
  const [inviteCount, setInviteCount] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) {
      setInviteCount(0);
      return;
    }
    let active = true;
    roomsApi
      .list()
      .then((d) => {
        if (active) setInviteCount(d.invitations.length);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, pathname]);

  useEffect(() => {
    if (!socket || !user) return;
    const onInvited = () => {
      setInviteCount((n) => n + 1);
    };
    socket.on("room:invited", onInvited);
    return () => {
      socket.off("room:invited", onInvited);
    };
  }, [socket, user]);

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
    <>
      <nav className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to={user ? "/dashboard" : "/"}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <Logo size={28} className="transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3" />
          <span className="font-display text-ink font-bold tracking-tight text-[17px]">
            SastraCode
          </span>
        </Link>

        {loading ? (
          <div className="h-9 w-28 rounded-xl skeleton" />
        ) : user ? (
          <div className="flex items-center gap-2">
            {/* Desktop/tablet nav pills */}
            <div className="hidden sm:flex items-center gap-1 p-1 rounded-2xl border border-line bg-bg-secondary">
              {links.map((l) => {
                const active = pathname === l.to || pathname.startsWith(l.to + "/");
                return (
                  <Link
                    key={l.to}
                    to={l.to}
                    className={`relative px-3.5 h-9 inline-flex items-center gap-1.5 rounded-xl text-[13px] font-semibold transition-colors ${
                      active ? "text-white" : "text-muted hover:text-ink"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-accent shadow-[0_2px_0_0_#5539D8]"
                      />
                    )}
                    <l.icon size={14} className="relative z-10" />
                    <span className="relative z-10">{l.label}</span>
                    {l.to === "/rooms" && inviteCount > 0 && (
                      <span className="relative z-10 ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-coral text-white text-[10px] font-bold">
                        {inviteCount > 9 ? "9+" : inviteCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenu((m) => !m)}
                className="h-10 pl-1.5 pr-2.5 inline-flex items-center gap-2 rounded-2xl border border-transparent hover:border-line hover:bg-bg-secondary transition-all"
                aria-expanded={menu}
                aria-label="Account menu"
              >
                <Avatar user={user} size={30} />
                <span className="text-ink text-sm font-semibold hidden md:inline max-w-[120px] truncate">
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
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.16, ease: EASE_OBSIDIAN }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-line-strong bg-panel shadow-pop overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-hairline bg-bg-secondary/60">
                      <div className="text-ink text-sm font-bold truncate">{user.displayName}</div>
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
                        className="w-full text-left px-3 py-2 rounded-xl text-sm font-medium text-muted hover:text-danger hover:bg-danger/10 inline-flex items-center gap-2 transition-colors"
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
              className="text-muted hover:text-ink font-semibold px-3 py-2 rounded-xl hover:bg-bg-secondary transition-colors hidden sm:inline"
            >
              Directory
            </Link>
            <Link
              to="/login"
              className="text-muted hover:text-ink font-semibold px-3 py-2 rounded-xl hover:bg-bg-secondary transition-colors"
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

    {/* Mobile bottom tab bar */}
    {user && (
      <div
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 border-t border-line bg-bg/95 backdrop-blur-md px-3 pt-2"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        <div className="grid grid-cols-3 gap-1.5 max-w-md mx-auto">
          {links.map((l) => {
            const active = pathname === l.to || pathname.startsWith(l.to + "/");
            return (
              <Link
                key={l.to}
                to={l.to}
                className={`relative flex flex-col items-center justify-center gap-1 py-2 rounded-2xl text-[11px] font-semibold transition-colors ${
                  active ? "text-white" : "text-muted"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-2xl bg-accent shadow-[0_2px_0_0_#5539D8]"
                  />
                )}
                <l.icon size={18} className="relative z-10" />
                <span className="relative z-10">{l.label}</span>
                {l.to === "/rooms" && inviteCount > 0 && (
                  <span className="absolute top-1 right-4 z-10 inline-flex items-center justify-center min-w-[16px] h-[16px] px-1 rounded-full bg-coral text-white text-[9px] font-bold">
                    {inviteCount > 9 ? "9+" : inviteCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    )}
    </>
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
      className="px-3 py-2 rounded-xl text-sm font-medium text-ink hover:bg-bg-secondary inline-flex items-center gap-2.5 w-full transition-colors"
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
        className="rounded-full object-cover border-2 border-line-strong"
      />
    );
  }
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-yellow border-2 border-ink/10 text-ink flex items-center justify-center text-xs font-bold"
    >
      {user.displayName.charAt(0).toUpperCase()}
    </div>
  );
}
