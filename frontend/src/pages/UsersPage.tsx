import { useCallback, useEffect, useState } from "react";
import { Search, UserPlus, Users as UsersIcon, RefreshCw, Loader2 } from "lucide-react";
import { DirectoryUser, usersApi } from "@/lib/usersApi";
import { UserCard } from "@/components/UserCard";
import { AddUserModal } from "@/components/AddUserModal";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader";
import { useToast } from "@/components/Toast";

type Sort = "solved" | "ranking" | "recent";

export function UsersPage() {
  const [users, setUsers] = useState<DirectoryUser[] | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("solved");
  const [showAdd, setShowAdd] = useState(false);
  const [removing, setRemoving] = useState<DirectoryUser | null>(null);
  const [removingBusy, setRemovingBusy] = useState(false);
  const [refreshAll, setRefreshAll] = useState(false);
  const [debouncedQ, setDebouncedQ] = useState("");
  const toast = useToast();

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQ(q), 250);
    return () => window.clearTimeout(t);
  }, [q]);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const { users } = await usersApi.list(debouncedQ, sort, signal);
      setUsers(users);
    } catch (e) {
      if (signal?.aborted) return;
      toast.error(e instanceof Error ? e.message : "load failed");
    }
  }, [debouncedQ, sort, toast]);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  async function doRemove() {
    if (!removing) return;
    setRemovingBusy(true);
    try {
      await usersApi.remove(removing.id);
      toast.success(`Removed @${removing.username}`);
      setRemoving(null);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "remove failed");
    } finally {
      setRemovingBusy(false);
    }
  }

  async function syncAll() {
    if (!users || users.length === 0) return;
    setRefreshAll(true);
    try {
      const res = await usersApi.syncAll();
      if (res.failed > 0) toast.error(`${res.failed} of ${res.total} user(s) failed to sync`);
      else toast.success(`Synced ${res.synced} user${res.synced === 1 ? "" : "s"}`);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "sync failed");
    } finally {
      setRefreshAll(false);
    }
  }

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <PageHeader
        eyebrow="Directory"
        title="LeetCode profiles"
        subtitle="Follow multiple public LeetCode profiles in one place. Each is synced on demand or on a schedule."
        actions={
          <>
            <button onClick={syncAll} disabled={refreshAll || !users || users.length === 0} className="btn-ghost">
              {refreshAll ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} Sync all
            </button>
            <button onClick={() => setShowAdd(true)} className="btn-primary">
              <UserPlus size={14} /> Add user
            </button>
          </>
        }
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <label className="relative flex-1 min-w-0">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-subtle" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name or handle…"
            className="input pl-9"
          />
        </label>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input w-full sm:max-w-[200px]">
          <option value="solved">Most solved</option>
          <option value="ranking">Best ranking</option>
          <option value="recent">Recently added</option>
        </select>
      </div>

      {users === null ? (
        <SkeletonGrid />
      ) : users.length === 0 ? (
        <EmptyState onAdd={() => setShowAdd(true)} />
      ) : (
        <>
          <div className="text-muted text-xs">
            {users.length} user{users.length === 1 ? "" : "s"}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u) => (
              <UserCard key={u.id} user={u} onChange={load} onRemoveRequest={setRemoving} />
            ))}
          </div>
        </>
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
        <div key={i} className="card space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl skeleton" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 skeleton w-2/3" />
              <div className="h-2.5 skeleton w-1/2" />
            </div>
          </div>
          <div className="h-14 skeleton rounded-xl" />
          <div className="h-8 skeleton rounded-lg" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="card text-center py-14">
      <div className="w-12 h-12 mx-auto rounded-xl bg-accent/10 text-accent flex items-center justify-center">
        <UsersIcon size={22} />
      </div>
      <h3 className="text-ink font-semibold mt-4">No users yet</h3>
      <p className="text-muted text-sm mt-1 max-w-sm mx-auto">
        Add a public LeetCode profile to start tracking stats, activity and badges.
      </p>
      <button onClick={onAdd} className="btn-primary mt-5">
        <UserPlus size={14} /> Add user
      </button>
    </div>
  );
}
