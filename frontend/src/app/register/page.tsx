"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, UserPlus } from "lucide-react";
import { useAuth } from "@/lib/authContext";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({ displayName: "", email: "", username: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await register(form);
      router.push("/onboarding/connect");
    } catch (e) {
      setError(e instanceof Error ? e.message : "registration failed");
    } finally {
      setBusy(false);
    }
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="card w-full max-w-md">
        <h1 className="text-white text-xl font-semibold">Create your account</h1>
        <p className="text-muted text-sm mt-1">You&apos;ll connect your LeetCode profile in the next step.</p>
        <form onSubmit={submit} className="mt-5 space-y-4">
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
            <input className="input" value={form.username} onChange={set("username")} required minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" />
            <p className="text-muted text-xs mt-1">3–24 chars: letters, digits, underscore.</p>
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" value={form.password} onChange={set("password")} required minLength={8} />
          </div>
          {error && <div className="text-red-400 text-sm">{error}</div>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <UserPlus size={14} />} Create account
          </button>
          <p className="text-muted text-xs text-center">
            Already have one? <Link href="/login" className="text-accent">Log in</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
