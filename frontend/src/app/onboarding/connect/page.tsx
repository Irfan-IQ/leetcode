"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Copy, Link2, Loader2, ShieldCheck } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { authApi } from "@/lib/authApi";
import { useAuth } from "@/lib/authContext";

export default function ConnectPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

interface Preview {
  username: string;
  realName: string | null;
  avatar: string | null;
  country: string | null;
  ranking: number | null;
}

function Inner() {
  const router = useRouter();
  const { refresh, leetcodeConnection } = useAuth();
  const [username, setUsername] = useState(leetcodeConnection?.username ?? "");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [verifyToken, setVerifyToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verifyResult, setVerifyResult] = useState<string | null>(null);

  async function doPreview(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setPreview(null);
    try {
      const { profile } = await authApi.previewLeetCode(username.trim());
      setPreview(profile);
    } catch (e) {
      setError(e instanceof Error ? e.message : "preview failed");
    } finally {
      setBusy(false);
    }
  }

  async function doConnect() {
    if (!preview) return;
    setBusy(true);
    setError(null);
    try {
      await authApi.connectLeetCode(preview.username);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "connect failed");
    } finally {
      setBusy(false);
    }
  }

  async function startVerify() {
    setBusy(true);
    setError(null);
    try {
      const { token } = await authApi.issueVerifyToken();
      setVerifyToken(token);
    } catch (e) {
      setError(e instanceof Error ? e.message : "could not issue token");
    } finally {
      setBusy(false);
    }
  }

  async function confirmVerify() {
    setBusy(true);
    setVerifyResult(null);
    try {
      const r = await authApi.verifyLeetCode();
      await refresh();
      setVerifyResult(r.verified ? "ok" : r.reason ?? "verification failed");
    } catch (e) {
      setVerifyResult(e instanceof Error ? e.message : "verification failed");
    } finally {
      setBusy(false);
    }
  }

  const connected = Boolean(leetcodeConnection);

  return (
    <main className="max-w-2xl mx-auto p-4 md:p-6">
      <div className="card">
        <h1 className="text-white text-xl font-semibold flex items-center gap-2">
          <Link2 size={18} className="text-accent" /> Connect your LeetCode profile
        </h1>
        <p className="text-muted text-sm mt-1">
          Enter your public LeetCode username. Entering a username only <em>claims</em> it; ownership verification is an
          optional second step.
        </p>

        <form onSubmit={doPreview} className="mt-5 flex items-center gap-2">
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="leetcode-username"
            className="input"
            required
          />
          <button type="submit" disabled={busy || !username.trim()} className="btn-ghost">
            {busy ? <Loader2 size={14} className="animate-spin" /> : null} Preview
          </button>
        </form>

        {error && <div className="text-red-400 text-sm mt-3">{error}</div>}

        {preview && (
          <div className="mt-5 rounded-lg border border-line p-4 flex items-center gap-4">
            {preview.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview.avatar} alt={preview.username} className="w-14 h-14 rounded-lg border border-line" />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-panel2 border border-line" />
            )}
            <div className="flex-1">
              <div className="text-white font-semibold">{preview.realName || preview.username}</div>
              <div className="text-muted text-xs">
                @{preview.username}
                {preview.country ? ` · ${preview.country}` : ""}
                {preview.ranking ? ` · rank #${preview.ranking.toLocaleString()}` : ""}
              </div>
            </div>
            <button onClick={doConnect} className="btn-primary" disabled={busy}>
              {busy ? <Loader2 size={14} className="animate-spin" /> : null} {connected ? "Reconnect" : "Connect"}
            </button>
          </div>
        )}

        {connected && (
          <div className="mt-6 border-t border-line pt-5">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <ShieldCheck size={16} className="text-accent" />
              Verify ownership (optional)
            </h3>
            <p className="text-muted text-sm mt-1">
              Prove this LeetCode profile is yours. We&apos;ll issue a short token; paste it into your LeetCode &ldquo;About me&rdquo;,
              save, then click Verify. We never ask for your password.
            </p>

            {!verifyToken ? (
              <button onClick={startVerify} disabled={busy} className="btn-ghost mt-3">
                Issue verification token
              </button>
            ) : (
              <div className="mt-3 space-y-3">
                <div className="flex items-center gap-2">
                  <code className="flex-1 rounded-md bg-panel2 border border-line px-3 py-2 text-accent text-sm">
                    {verifyToken}
                  </code>
                  <button
                    onClick={() => navigator.clipboard.writeText(verifyToken)}
                    className="btn-ghost"
                    aria-label="Copy"
                  >
                    <Copy size={14} />
                  </button>
                </div>
                <p className="text-muted text-xs">
                  Paste into <a className="text-accent" target="_blank" rel="noreferrer" href="https://leetcode.com/profile">LeetCode &rsaquo; Edit Profile &rsaquo; Summary</a> then save. Click Verify below.
                </p>
                <div className="flex items-center gap-2">
                  <button onClick={confirmVerify} disabled={busy} className="btn-primary">
                    {busy ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />} Verify
                  </button>
                  {verifyResult === "ok" && <span className="text-accent text-sm">Verified!</span>}
                  {verifyResult && verifyResult !== "ok" && <span className="text-red-400 text-sm">{verifyResult}</span>}
                </div>
              </div>
            )}
          </div>
        )}

        {connected && (
          <div className="mt-6 flex items-center justify-end">
            <button onClick={() => router.push("/dashboard")} className="btn-primary">
              Go to dashboard
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
