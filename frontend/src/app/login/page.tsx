"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/lib/authContext";
import { AuthShell } from "@/components/AuthShell";
import { useToast } from "@/components/Toast";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const toast = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await login(identifier, password);
      toast.success("Welcome back");
      router.push("/dashboard");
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
          <input className="input" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required autoFocus />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <label className="label mb-0">Password</label>
            <span className="text-[11px] text-subtle">Reset coming soon</span>
          </div>
          <input className="input mt-1.5" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full py-2.5">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <LogIn size={14} />} Log in
        </button>
        <p className="text-muted text-xs text-center pt-2">
          New here? <Link href="/register" className="text-accent hover:underline">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
