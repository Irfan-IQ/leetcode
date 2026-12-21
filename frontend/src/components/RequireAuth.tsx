import { useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/authContext";
import { Loader2 } from "lucide-react";

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectedRef = useRef(false);

  useEffect(() => {
    if (loading || user || redirectedRef.current) return;
    if (location.pathname === "/login") return;

    redirectedRef.current = true;
    navigate("/login", {
      replace: true,
      state: { from: location.pathname + location.search },
    });
  }, [loading, user, navigate, location.pathname, location.search]);

  useEffect(() => {
    if (user) {
      redirectedRef.current = false;
    }
  }, [user]);

  if (loading || !user) {
    return (
      <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <Loader2 className="animate-spin text-muted" />
      </main>
    );
  }
  return <>{children}</>;
}
