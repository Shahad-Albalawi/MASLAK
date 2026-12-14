"use client";
// Keeps the student's own data (kept in localStorage by each feature) in her account, so it follows her
// to any device. Features do not need to know about it: changes are noticed and uploaded a few seconds later.
import { supabase } from "./supabase";

export const SYNC_KEYS = [
  "maslak-progress-v1",          // courses and quizzes
  "maslak-study-sessions-v1",    // study-room session summaries (numbers only)
  "maslak-study-travel-v1",      // study travel: home, trips, stays
  "maslak-study-journey-v1",     // the 2D journey
  "maslak-alert-settings-v1",    // alert delay and order (sounds themselves stay on the device)
  "maslak-study-name",           // name shown in a shared room
] as const;

const META = "maslak-sync-meta-v1"; // { user, pushed: { key: lastUploadedText }, at: { key: cloudUpdatedAt } }
type Meta = { user: string | null; pushed: Record<string, string>; at: Record<string, string> };

function readMeta(): Meta {
  try { return { user: null, pushed: {}, at: {}, ...JSON.parse(localStorage.getItem(META) ?? "{}") }; } catch { return { user: null, pushed: {}, at: {} }; }
}
function writeMeta(m: Meta) { try { localStorage.setItem(META, JSON.stringify(m)); } catch {} }
const local = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

/** Session lists from two devices are joined, not replaced (same session = same start time). */
export function mergeSessions(a: unknown, b: unknown) {
  const list = [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])] as { startedAt?: number }[];
  const seen = new Map<number | string, unknown>();
  list.forEach((s, i) => seen.set(s?.startedAt ?? `x${i}`, s));
  return [...seen.values()].sort((x, y) => ((y as { startedAt: number }).startedAt ?? 0) - ((x as { startedAt: number }).startedAt ?? 0)).slice(0, 200);
}

/**
 * After sign-in: bring the account's data to this device (and this device's data to the account).
 * Returns true when local data changed, so the page should reload to show it.
 */
export async function pullAll(userId: string): Promise<boolean> {
  const sb = supabase();
  if (!sb) return false;
  const { data, error } = await sb.from("user_data").select("key,value,updated_at").in("key", [...SYNC_KEYS]);
  if (error) return false;
  const meta = readMeta();
  const firstTime = meta.user !== userId;
  if (firstTime) { meta.user = userId; meta.pushed = {}; meta.at = {}; }
  let changed = false;
  const cloud = new Map((data ?? []).map((r) => [r.key as string, r as { key: string; value: unknown; updated_at: string }]));

  for (const key of SYNC_KEYS) {
    const row = cloud.get(key), here = local(key);
    if (!row) continue;                                        // nothing in the account yet: the next push uploads it
    const cloudText = typeof row.value === "string" ? row.value : JSON.stringify(row.value);
    if (cloudText === here) { meta.pushed[key] = here; meta.at[key] = row.updated_at; continue; }
    let next = cloudText;
    if (key === "maslak-study-sessions-v1" && here) {
      try { next = JSON.stringify(mergeSessions(JSON.parse(cloudText), JSON.parse(here))); } catch {}
    } else if (!firstTime && here !== null && here !== meta.pushed[key] && Date.parse(row.updated_at) === Date.parse(meta.at[key] ?? "")) {
      continue;                                                // only this device changed since: keep it, it gets uploaded
    }
    try { localStorage.setItem(key, next); changed = true; } catch {}
    meta.pushed[key] = next === cloudText ? cloudText : "";    // merged lists still need uploading
    meta.at[key] = row.updated_at;
  }
  writeMeta(meta);
  return changed;
}

/** Upload whatever changed on this device since the last upload. */
export async function pushChanged(userId: string) {
  const sb = supabase();
  if (!sb) return;
  const meta = readMeta();
  if (meta.user !== userId) return;                            // pullAll runs first after every sign-in
  const rows = SYNC_KEYS.flatMap((key) => {
    const v = local(key);
    if (v === null || v === meta.pushed[key]) return [];
    let value: unknown = v;
    try { value = JSON.parse(v); } catch {}
    return [{ user_id: userId, key, value, updated_at: new Date().toISOString() }];
  });
  if (!rows.length) return;
  const { error } = await sb.from("user_data").upsert(rows, { onConflict: "user_id,key" });
  if (error) return;
  rows.forEach((r) => { meta.pushed[r.key] = local(r.key) ?? ""; meta.at[r.key] = r.updated_at; });
  writeMeta(meta);
}

/** On sign-out the account's data is removed from this device (a shared laptop stays private). */
export function clearLocal() {
  for (const key of SYNC_KEYS) { try { localStorage.removeItem(key); } catch {} }
  try { localStorage.removeItem(META); } catch {}
}
