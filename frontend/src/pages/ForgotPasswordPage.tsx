import { Link } from "react-router-dom";
import { useState } from "react";
import { Loader2, Mail, CheckCircle2 } from "lucide-react";
import { authApi } from "@/lib/authApi";
import { AuthShell } from "@/components/AuthShell";
import { useToast } from "@/components/Toast";

export function ForgotPasswordPage() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setSubmitted(res.message);
      setDevResetUrl(res.devResetUrl ?? null);
      toast.success("Reset request submitted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell eyebrow="Account recovery" title="Forgot password" subtitle="Enter your email to generate a password reset link.">
      {submitted ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-accent/30 bg-accent/10 p-4 text-sm text-slate-200 flex gap-2.5">
            <CheckCircle2 size={18} className="text-accent shrink-0 mt-0.5" />
            <span>{submitted}</span>
          </div>
          {devResetUrl && (
            <div className="rounded-lg border border-line bg-panel2 p-3 text-xs space-y-1.5">
              <div className="text-muted uppercase tracking-wider">Development reset link</div>
              <a href={devResetUrl} className="text-accent hover:underline break-all block">
                {devResetUrl}
              </a>
            </div>
          )}
          <Link to="/login" className="btn-ghost w-full">
            Back to log in
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full py-2.5">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />} Send reset link
          </button>
          <p className="text-muted text-xs text-center pt-2">
            Remembered it?{" "}
            <Link to="/login" className="text-accent hover:underline">
              Log in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
