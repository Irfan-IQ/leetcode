"use client";
import { useState } from "react";
import { Loader2, Save, Link2, Unlink } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/lib/authContext";
import { authApi } from "@/lib/authApi";
import Link from "next/link";

export default function SettingsPage() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { user, leetcodeConnection, refresh } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [profileVisible, setProfileVisible] = useState(true);
  const [friendsOpen, setFriendsOpen] = useState(true);
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfileBusy(true);
    setProfileMsg(null);
    try {
      await authApi.updateProfile({
        displayName,
        bio: bio || null,
        avatarUrl: avatarUrl || null,
        profileVisible,
        friendsOpen,
      });
      await refresh();
      setProfileMsg("Saved.");
    } catch (e) {
      setProfileMsg(e instanceof Error ? e.message : "save failed");
    } finally {
      setProfileBusy(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwBusy(true);
    setPwMsg(null);
    try {
      await authApi.changePassword(currentPw, newPw);
      setPwMsg("Password changed. You've been signed out of other sessions.");
      setCurrentPw("");
      setNewPw("");
    } catch (e) {
      setPwMsg(e instanceof Error ? e.message : "change failed");
    } finally {
      setPwBusy(false);
    }
  }

  async function disconnect() {
    await authApi.disconnectLeetCode();
    await refresh();
  }

  return (
    <main className="max-w-2xl mx-auto p-4 md:p-6 space-y-6">
      <h1 className="text-white text-xl font-semibold">Settings</h1>

      <form onSubmit={saveProfile} className="card space-y-4">
        <h2 className="text-white font-semibold">Profile</h2>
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
        <div className="flex items-center gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-white">
            <input type="checkbox" checked={profileVisible} onChange={(e) => setProfileVisible(e.target.checked)} />
            Profile is public
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-white">
            <input type="checkbox" checked={friendsOpen} onChange={(e) => setFriendsOpen(e.target.checked)} />
            Accept friend requests
          </label>
        </div>
        {profileMsg && <div className="text-sm text-muted">{profileMsg}</div>}
        <button type="submit" disabled={profileBusy} className="btn-primary">
          {profileBusy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save profile
        </button>
      </form>

      <div className="card space-y-3">
        <h2 className="text-white font-semibold">LeetCode connection</h2>
        {leetcodeConnection ? (
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-white text-sm">
                @{leetcodeConnection.username}{" "}
                {leetcodeConnection.verified ? (
                  <span className="pill bg-accent/15 text-accent ml-1">Verified</span>
                ) : (
                  <span className="pill bg-amber-500/15 text-amber-400 ml-1">Unverified</span>
                )}
              </div>
              <div className="text-muted text-xs">Connected {new Date(leetcodeConnection.connectedAt).toLocaleString()}</div>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/onboarding/connect" className="btn-ghost"><Link2 size={14} /> Re-verify</Link>
              <button onClick={disconnect} className="btn-danger"><Unlink size={14} /> Disconnect</button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <p className="text-muted text-sm">No LeetCode profile connected yet.</p>
            <Link href="/onboarding/connect" className="btn-primary"><Link2 size={14} /> Connect</Link>
          </div>
        )}
      </div>

      <form onSubmit={savePassword} className="card space-y-4">
        <h2 className="text-white font-semibold">Password</h2>
        <div>
          <label className="label">Current password</label>
          <input className="input" type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} required />
        </div>
        <div>
          <label className="label">New password</label>
          <input className="input" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} required minLength={8} />
        </div>
        {pwMsg && <div className="text-sm text-muted">{pwMsg}</div>}
        <button type="submit" disabled={pwBusy} className="btn-primary">
          {pwBusy ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Change password
        </button>
      </form>
    </main>
  );
}
