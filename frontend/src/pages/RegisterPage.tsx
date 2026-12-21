import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Loader2, UserPlus } from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { AuthShell } from "@/components/AuthShell";
import { useToast } from "@/components/Toast";

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ displayName: "", email: "", username: "", password: "" });
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await register(form);
      toast.success("Account created");
      navigate("/onboarding/connect");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "registration failed");
    } finally {
      setBusy(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <AuthShell eyebrow="Get started" title="Create your account" subtitle="You'll connect your LeetCode profile next.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Display name</label>
          <input className="input" value={form.displayName} onChange={set("displayName")} required maxLength={60} />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" type="email" value={form.email} onChange={set("email")} required />
        </div>
        <div>
          <label className="label">Username</label>
          <input
            className="input"
            value={form.username}
            onChange={set("username")}
            required
            minLength={3}
            maxLength={24}
            pattern="[A-Za-z0-9_]+"
          />
          <p className="text-subtle text-[11px] mt-1">3–24 chars: letters, digits, underscore.</p>
        </div>
        <div>
          <label className="label">Password</label>
          <input className="input" type="password" value={form.password} onChange={set("password")} required minLength={8} />
          <p className="text-subtle text-[11px] mt-1">At least 8 characters.</p>
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full py-2.5">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />} Create account
        </button>
        <p className="text-muted text-xs text-center pt-2">
          Already have one?{" "}
          <Link to="/login" className="text-accent hover:underline">
            Log in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
