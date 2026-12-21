"use client";
import { useCallback, useEffect, useState } from "react";
import { Search, UserPlus, Users as UsersIcon, RefreshCw, Loader2 } from "lucide-react";
import { DirectoryUser, usersApi } from "@/lib/usersApi";
import { UserCard } from "@/components/UserCard";
import { AddUserModal } from "@/components/AddUserModal";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type Sort = "solved" | "ranking" | "recent";

export default function UsersPage() {
  const [users, setUsers] = useState<DirectoryUser[] | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("solved");
  const [showAdd, setShowAdd] = useState(false);
  const [removing, setRemoving] = useState<DirectoryUser | null>(null);
  const [removingBusy, setRemovingBusy] = useState(false);
  const [refreshAll, setRefreshAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const { users } = await usersApi.list(q, sort);
      setUsers(users);
    } catch (e) {
      setError(e instanceof Error ? e.message : "load failed");
    }
  }, [q, sort]);

  useEffect(() => {
    load();
  }, [load]);

  async function doRemove() {
    if (!removing) return;
    setRemovingBusy(true);
    try {
      await usersApi.remove(removing.id);
      setRemoving(null);
      load();
    } finally {
      setRemovingBusy(false);
    }
  }

  async function syncAll() {
    if (!users) return;
    setRefreshAll(true);
    try {
      await Promise.allSettled(users.map((u) => usersApi.sync(u.id)));
      await load();
    } finally {
      setRefreshAll(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto p-4 md:p-6 space-y-5">
      <header className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-white text-xl font-semibold flex items-center gap-2">
            <UsersIcon size={18} /> User Directory
          </h1>
          <p className="text-muted text-sm">Multiple LeetCode profiles, synced on demand.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={syncAll}
            disabled={refreshAll || !users || users.length === 0}
            className="inline-flex items-center gap-1 rounded-md bg-panel border border-line hover:border-muted px-3 py-2 text-sm text-white disabled:opacity-60"
          >
            {refreshAll ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Sync all
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="inline-flex items-center gap-1 rounded-md bg-accent text-black px-3 py-2 text-sm font-medium"
          >
            <UserPlus size={14} /> Add user
          </button>
        </div>
      </header>

      <div className="flex items-center gap-2 flex-wrap">
        <label className="relative flex-1 min-w-[220px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or handle"
            className="w-full rounded-md bg-panel2 border border-line focus:border-accent outline-none pl-9 pr-3 py-2 text-white placeholder:text-muted"
          />
        </label>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="rounded-md bg-panel2 border border-line text-white px-3 py-2 text-sm"
        >
          <option value="solved">Sort: most solved</option>
          <option value="ranking">Sort: best ranking</option>
          <option value="recent">Sort: recently added</option>
        </select>
      </div>

      {error && <div className="card text-red-400 text-sm">{error}</div>}

      {users === null ? (
        <SkeletonGrid />
      ) : users.length === 0 ? (
        <EmptyState onAdd={() => setShowAdd(true)} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((u) => (
            <UserCard key={u.id} user={u} onChange={load} onRemoveRequest={setRemoving} />
          ))}
        </div>
      )}

      {showAdd && <AddUserModal onClose={() => setShowAdd(false)} onAdded={load} />}
      {removing && (
        <ConfirmDialog
          title={`Remove ${removing.realName || removing.username}?`}
          message={`This removes @${removing.username} and all cached statistics, activity, and badges from your directory. You can add them again later.`}
          onCancel={() => setRemoving(null)}
          onConfirm={doRemove}
          busy={removingBusy}
        />
      )}
    </main>
  );
}

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="card animate-pulse space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-panel2" />
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-panel2 rounded w-2/3" />
              <div className="h-2 bg-panel2 rounded w-1/2" />
            </div>
          </div>
          <div className="h-8 bg-panel2 rounded" />
          <div className="h-6 bg-panel2 rounded" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="card text-center py-12">
      <UsersIcon size={32} className="mx-auto text-muted" />
      <h3 className="text-white font-medium mt-3">No users yet</h3>
      <p className="text-muted text-sm mt-1">Add a LeetCode profile to populate the directory.</p>
      <button
        onClick={onAdd}
        className="mt-4 inline-flex items-center gap-1 rounded-md bg-accent text-black px-4 py-2 text-sm font-medium"
      >
        <UserPlus size={14} /> Add user
      </button>
    </div>
  );
}
