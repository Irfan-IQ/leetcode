"use client";
import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { authApi, LeetCodeConnectionDTO, PlatformUser } from "./authApi";

interface AuthState {
  user: PlatformUser | null;
  leetcodeConnection: LeetCodeConnectionDTO | null;
  loading: boolean;
  refresh: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<void>;
  register: (body: { displayName: string; email: string; username: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PlatformUser | null>(null);
  const [leetcodeConnection, setLc] = useState<LeetCodeConnectionDTO | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await authApi.me();
      setUser(res.user);
      setLc(res.leetcodeConnection ?? null);
    } catch {
      setUser(null);
      setLc(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value: AuthState = {
    user,
    leetcodeConnection,
    loading,
    refresh,
    login: async (identifier, password) => {
      const { user } = await authApi.login(identifier, password);
      setUser(user);
      await refresh();
    },
    register: async (body) => {
      const { user } = await authApi.register(body);
      setUser(user);
      await refresh();
    },
    logout: async () => {
      await authApi.logout();
      setUser(null);
      setLc(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
