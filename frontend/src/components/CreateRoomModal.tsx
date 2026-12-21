import { useState } from "react";
import { motion } from "framer-motion";
import { Loader2, X, Plus } from "lucide-react";
import { roomsApi, type RoomSummary } from "@/lib/roomsApi";
import { useToast } from "./Toast";
import { EASE_OBSIDIAN } from "./Motion";

const TIMEZONES = [
  "UTC",
  "Asia/Kolkata",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Berlin",
  "Asia/Singapore",
  "Asia/Tokyo",
];

export function CreateRoomModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (room: RoomSummary) => void;
}) {
  const toast = useToast();
  const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  const defaultTz = TIMEZONES.includes(detectedTz) ? detectedTz : "UTC";

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [competitionType, setCompetitionType] = useState<"daily" | "weekly" | "both">("both");
  const [maxMembers, setMaxMembers] = useState(20);
  const [timezone, setTimezone] = useState(defaultTz);
  const [allowLateJoin, setAllowLateJoin] = useState(true);
  const [allowHistoricalScoring, setAllowHistoricalScoring] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { room } = await roomsApi.create({
        name: name.trim(),
        description: description.trim(),
        visibility,
        competitionType,
        maxMembers: Number(maxMembers),
        timezone,
        allowLateJoin,
        allowHistoricalScoring,
      });
      toast.success(`Created room "${room.name}"`);
      onCreated(room);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create room");
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#080B0A]/80 p-4 backdrop-blur-md"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24, ease: EASE_OBSIDIAN }}
        className="card-elevated w-full max-w-lg p-6 shadow-pop max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-white text-lg font-semibold">Create room</h2>
            <p className="text-muted text-xs mt-0.5">Set up a room and share the invite link with friends.</p>
          </div>
          <button onClick={onClose} className="text-muted hover:text-white p-1" aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Room name</label>
            <input
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Placement Prep Squad"
              required
              minLength={2}
              maxLength={80}
              autoFocus
            />
          </div>

          <div>
            <label className="label">Description (optional)</label>
            <textarea
              className="input min-h-[72px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Daily problem-solving streak group"
              maxLength={400}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Visibility</label>
              <select
                className="input"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as "public" | "private")}
              >
                <option value="public">Public</option>
                <option value="private">Private (invite only)</option>
              </select>
            </div>
            <div>
              <label className="label">Competitions</label>
              <select
                className="input"
                value={competitionType}
                onChange={(e) => setCompetitionType(e.target.value as "daily" | "weekly" | "both")}
              >
                <option value="both">Daily &amp; Weekly</option>
                <option value="daily">Daily only</option>
                <option value="weekly">Weekly only</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Max members</label>
              <input
                className="input"
                type="number"
                min={2}
                max={200}
                value={maxMembers}
                onChange={(e) => setMaxMembers(Number(e.target.value))}
                required
              />
            </div>
            <div>
              <label className="label">Timezone</label>
              <select className="input" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="flex items-start gap-2.5 rounded-md border border-line bg-panel2 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={allowLateJoin}
                onChange={(e) => setAllowLateJoin(e.target.checked)}
                className="mt-0.5 accent-accent"
              />
              <div>
                <div className="text-white text-xs font-medium">Allow late join</div>
                <div className="text-muted text-[11px]">Members can join mid-period.</div>
              </div>
            </label>
            <label className="flex items-start gap-2.5 rounded-md border border-line bg-panel2 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={allowHistoricalScoring}
                onChange={(e) => setAllowHistoricalScoring(e.target.checked)}
                className="mt-0.5 accent-accent"
              />
              <div>
                <div className="text-white text-xs font-medium">Count prior solves</div>
                <div className="text-muted text-[11px]">Include solves before joining.</div>
              </div>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={busy || name.trim().length < 2} className="btn-primary">
              {busy ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Create room
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
