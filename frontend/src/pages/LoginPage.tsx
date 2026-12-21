import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { AuthShell } from "@/components/AuthShell";
import { useToast } from "@/components/Toast";

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const toast = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || "/dashboard";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await login(identifier, password);
      toast.success("Welcome back");
      navigate(from, { replace: true });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell eyebrow="Sign in" title="Welcome back" subtitle="Log in to your SastraCode account.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Email or username</label>
          <input
            className="input"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            autoFocus
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label mb-0">Password</label>
            <Link to="/forgot-password" className="text-[11px] text-accent hover:underline">
              Forgot password?
            </Link>
          </div>
          <input
            className="input mt-1.5"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full py-2.5">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <LogIn size={14} />} Log in
        </button>
        <p className="text-muted text-xs text-center pt-2">
          New here?{" "}
          <Link to="/register" className="text-accent hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
