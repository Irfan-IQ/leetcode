import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { Loader2, KeyRound, AlertCircle } from "lucide-react";
import { authApi } from "@/lib/authApi";
import { AuthShell } from "@/components/AuthShell";
import { useToast } from "@/components/Toast";

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const token = params.get("token") ?? "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setBusy(true);
    try {
      await authApi.resetPassword(token, newPassword);
      toast.success("Password reset successfully");
      navigate("/login", { replace: true });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "reset failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell eyebrow="Account recovery" title="Reset password" subtitle="Choose a new password for your account.">
      {!token ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300 flex gap-2">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>Missing reset token. Please request a new password reset link.</span>
          </div>
          <Link to="/forgot-password" className="btn-primary w-full">
            Request reset link
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">New password</label>
            <input
              className="input"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
              autoFocus
            />
          </div>
          <div>
            <label className="label">Confirm password</label>
            <input
              className="input"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full py-2.5">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <KeyRound size={14} />} Reset password
          </button>
        </form>
      )}
    </AuthShell>
  );
}
