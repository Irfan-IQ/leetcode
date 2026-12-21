import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, Search } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { authApi } from "@/lib/authApi";
import { useAuth } from "@/lib/authContext";
import { useToast } from "@/components/Toast";
import { PageHeader } from "@/components/PageHeader";

export function OnboardingConnectPage() {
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
  const navigate = useNavigate();
  const { refresh, leetcodeConnection } = useAuth();
  const toast = useToast();
  const [username, setUsername] = useState(leetcodeConnection?.username ?? "");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [busy, setBusy] = useState(false);

  const connected = Boolean(leetcodeConnection);
  const currentStep = connected ? 3 : preview ? 2 : 1;

  async function doPreview(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setPreview(null);
    try {
      const { profile } = await authApi.previewLeetCode(username.trim());
      setPreview(profile);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "preview failed");
    } finally {
      setBusy(false);
    }
  }

  async function doConnect() {
    if (!preview) return;
    setBusy(true);
    try {
      await authApi.connectLeetCode(preview.username);
      await refresh();
      toast.success(`Connected @${preview.username}`);
      navigate("/dashboard");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "connect failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="max-w-2xl mx-auto px-4 md:px-6 py-10 space-y-6">
      <PageHeader
        eyebrow="Connect"
        title="Connect your LeetCode profile"
        subtitle="Enter your public LeetCode username to link your stats and join competitions."
      />

      <Stepper step={currentStep} />

      <div className="card">
        <SectionHead num={1} title="Find your profile" done={Boolean(preview) || connected} />
        <form onSubmit={doPreview} className="mt-4 flex items-center gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" />
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="leetcode-username"
              className="input pl-9"
              required
              autoFocus
            />
          </div>
          <button type="submit" disabled={busy || !username.trim()} className="btn-ghost">
            {busy ? <Loader2 size={14} className="animate-spin" /> : null} Preview
          </button>
        </form>

        {preview && (
          <div className="mt-4 rounded-lg border border-line bg-panel2 p-4 flex items-center gap-4">
            {preview.avatar ? (
              <img src={preview.avatar} alt={preview.username} className="w-14 h-14 rounded-lg border border-line object-cover" />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-panel border border-line" />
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
              {busy ? <Loader2 size={14} className="animate-spin" /> : null} {connected ? "Update" : "Connect"}
            </button>
          </div>
        )}
      </div>

      {connected && (
        <div className="flex items-center justify-end">
          <button onClick={() => navigate("/dashboard")} className="btn-primary">
            Go to dashboard <ArrowRight size={14} />
          </button>
        </div>
      )}
    </main>
  );
}

function Stepper({ step }: { step: number }) {
  const steps = ["Find profile", "Connect", "Done"];
  return (
    <div className="flex items-center gap-2">
      {steps.map((s, i) => {
        const n = i + 1;
        const state = n < step ? "done" : n === step ? "current" : "future";
        return (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div
              className={`w-6 h-6 rounded-full text-[11px] font-semibold flex items-center justify-center transition ${
                state === "done"
                  ? "bg-accent text-black"
                  : state === "current"
                    ? "bg-accent/15 text-accent border border-accent/40"
                    : "bg-panel2 text-subtle border border-line"
              }`}
            >
              {state === "done" ? <CheckCircle2 size={12} /> : n}
            </div>
            <span className={`text-xs ${state === "future" ? "text-subtle" : "text-slate-300"}`}>{s}</span>
            {i < steps.length - 1 && <div className="flex-1 h-px bg-line" />}
          </div>
        );
      })}
    </div>
  );
}

function SectionHead({ num, title, done }: { num: number; title: string; done?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-6 h-6 rounded-full text-[11px] font-semibold flex items-center justify-center ${
          done ? "bg-accent text-black" : "bg-panel2 text-muted border border-line"
        }`}
      >
        {done ? <CheckCircle2 size={12} /> : num}
      </div>
      <h3 className="text-white font-semibold">{title}</h3>
    </div>
  );
}
