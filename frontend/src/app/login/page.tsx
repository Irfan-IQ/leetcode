"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { useAuth } from "@/lib/authContext";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(identifier, password);
      router.push("/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "login failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="card w-full max-w-md">
        <h1 className="text-white text-xl font-semibold">Welcome back</h1>
        <p className="text-muted text-sm mt-1">Log in to your SastraCode account.</p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div>
            <label className="label">Email or username</label>
            <input className="input" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required autoFocus />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <div className="text-red-400 text-sm">{error}</div>}
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? <Loader2 size={14} className="animate-spin" /> : <LogIn size={14} />} Log in
          </button>
          <p className="text-muted text-xs text-center">
            New here? <Link href="/register" className="text-accent">Create an account</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
