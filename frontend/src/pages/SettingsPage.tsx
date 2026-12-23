import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Save, Link2, ShieldCheck, Unlink } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/authContext";
import { authApi } from "@/lib/authApi";
import { PageHeader } from "@/components/PageHeader";
import { useToast } from "@/components/Toast";

export function SettingsPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { user, leetcodeConnection, refresh } = useAuth();
  const toast = useToast();
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [profileVisible, setProfileVisible] = useState(user?.profileVisible ?? true);
  const [friendsOpen, setFriendsOpen] = useState(user?.friendsOpen ?? true);
  const [profileBusy, setProfileBusy] = useState(false);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileBusy(true);
    try {
      await authApi.updateProfile({
        displayName,
        bio: bio || null,
        avatarUrl: avatarUrl || null,
        profileVisible,
        friendsOpen,
      });
      await refresh();
      toast.success("Profile saved");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "save failed");
    } finally {
      setProfileBusy(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwBusy(true);
    try {
      await authApi.changePassword(currentPw, newPw);
      toast.success("Password changed. Other sessions signed out.");
      setCurrentPw("");
      setNewPw("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "change failed");
    } finally {
      setPwBusy(false);
    }
  }

  async function disconnect() {
    await authApi.disconnectLeetCode();
    await refresh();
    toast.success("LeetCode profile disconnected");
  }

  return (
    <main className="max-w-2xl mx-auto px-4 md:px-6 py-10 space-y-6">
      <PageHeader eyebrow="Account" title="Settings" subtitle="Manage your profile, LeetCode connection, and password." />

      <form onSubmit={saveProfile} className="card space-y-4">
        <div>
          <h2 className="text-ink font-semibold">Profile</h2>
          <p className="text-muted text-xs mt-0.5">Shown on your public developer profile.</p>
        </div>
        <div>
          <label className="label">Display name</label>
          <input className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} />
        </div>
        <div>
          <label className="label">Avatar URL</label>
          <input className="input" value={avatarUrl ?? ""} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." />
        </div>
        <div>
          <label className="label">Bio</label>
          <textarea className="input min-h-[80px]" value={bio ?? ""} onChange={(e) => setBio(e.target.value)} maxLength={500} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Toggle checked={profileVisible} onChange={setProfileVisible} label="Profile is public" sub="Allow anyone to view your profile." />
          <Toggle checked={friendsOpen} onChange={setFriendsOpen} label="Accept friend requests" sub="Control incoming friend requests." />
        </div>
        <div className="flex items-center justify-end">
          <button type="submit" disabled={profileBusy} className="btn-primary">
            {profileBusy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save profile
          </button>
        </div>
      </form>

      <div className="card space-y-3">
        <h2 className="text-ink font-semibold">LeetCode connection</h2>
        {leetcodeConnection ? (
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div>
              <div className="text-ink text-sm flex items-center gap-2 flex-wrap">
                <span className="font-mono">@{leetcodeConnection.username}</span>
                <span
                  className={`pill text-[10px] ${
                    leetcodeConnection.verified ? "bg-lime/55 text-ink" : "bg-yellow/45 text-ink"
                  }`}
                >
                  {leetcodeConnection.verified ? "Verified" : "Unverified"}
                </span>
              </div>
              <div className="text-muted text-xs mt-0.5">
                Connected {new Date(leetcodeConnection.connectedAt).toLocaleString()}
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {!leetcodeConnection.verified && (
                <Link to="/onboarding/connect" className="btn-primary">
                  <ShieldCheck size={14} /> Verify
                </Link>
              )}
              <Link to="/onboarding/connect" className="btn-ghost">
                <Link2 size={14} /> Change
              </Link>
              <button onClick={disconnect} className="btn-danger">
                <Unlink size={14} /> Disconnect
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <p className="text-muted text-sm">No LeetCode profile connected yet.</p>
            <Link to="/onboarding/connect" className="btn-primary">
              <Link2 size={14} /> Connect
            </Link>
          </div>
        )}
      </div>

      <form onSubmit={savePassword} className="card space-y-4">
        <div>
          <h2 className="text-ink font-semibold">Password</h2>
          <p className="text-muted text-xs mt-0.5">Changing your password signs out all other sessions.</p>
        </div>
        <div>
          <label className="label">Current password</label>
          <input className="input" type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} required />
        </div>
        <div>
          <label className="label">New password</label>
          <input className="input" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} required minLength={8} />
        </div>
        <div className="flex items-center justify-end">
          <button type="submit" disabled={pwBusy} className="btn-primary">
            {pwBusy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Change password
          </button>
        </div>
      </form>
    </main>
  );
}

function Toggle({ checked, onChange, label, sub }: { checked: boolean; onChange: (b: boolean) => void; label: string; sub?: string }) {
  return (
    <label className="flex items-start gap-3 rounded-md border border-line bg-panel2 p-3 cursor-pointer hover:border-subtle transition">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 accent-accent" />
      <div>
        <div className="text-ink text-sm font-medium">{label}</div>
        {sub && <div className="text-muted text-xs">{sub}</div>}
      </div>
    </label>
  );
}
