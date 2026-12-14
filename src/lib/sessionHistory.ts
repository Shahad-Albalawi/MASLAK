"use client";
// The student's past study sessions (numbers only), kept in this browser like the rest of the site's
// progress (there are no accounts yet). Every read/write is guarded: blocked storage just starts empty.
import type { SessionSummary } from "@/lib/focusEvents";

const KEY = "maslak-study-sessions-v1";
const MAX = 200;
const EMPTY: SessionSummary[] = [];
const listeners = new Set<() => void>();
let cache: SessionSummary[] | null = null;

function read(): SessionSummary[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : [];
    cache = Array.isArray(v) ? v : [];
  } catch {
    cache = [];
  }
  return cache!;
}

function write(list: SessionSummary[]) {
  cache = list;
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {}
  listeners.forEach((fn) => fn());
}

export const getSessions = () => read();
export const getServerSessions = () => EMPTY;
export function subscribeSessions(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function addSession(s: SessionSummary) {
  write([s, ...read()].slice(0, MAX));
}

export function clearSessions() {
  write([]);
}

/** Totals for sessions that started in the last 7 days. */
export function lastWeek(list: SessionSummary[], now = Date.now()) {
  const recent = list.filter((s) => now - s.startedAt <= 7 * 24 * 3600 * 1000);
  const total = recent.reduce((a, s) => a + Math.round((s.endedAt - s.startedAt) / 1000), 0);
  const cam = recent.filter((s) => s.cameraUsed && s.trackedSeconds > 0);
  const tracked = cam.reduce((a, s) => a + s.trackedSeconds, 0);
  const focus = cam.reduce((a, s) => a + s.focusSeconds, 0);
  return { sessions: recent.length, totalSeconds: total, focusShare: tracked ? focus / tracked : null };
}
