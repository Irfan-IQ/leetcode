import { DashboardPayload } from "./types";

export async function fetchDashboard(username?: string): Promise<DashboardPayload> {
  const path = username ? `/api/dashboard/${encodeURIComponent(username)}` : "/api/dashboard";
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return (await res.json()) as DashboardPayload;
}
