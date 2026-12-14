// The student's own alert sounds and settings. Kept in this browser only (IndexedDB + localStorage);
// nothing is uploaded.

export type AlertSound = { id: string; name: string; blob: Blob };
export type AlertSettings = { enabled: boolean; delayValue: number; delayUnit: "sec" | "min"; order: "random" | "sequence" };

export const MAX_SOUNDS = 10;
export const MAX_SOUND_BYTES = 5 * 1024 * 1024; // 5 MB per file
const SETTINGS_KEY = "maslak-alert-settings-v1";
const DB_NAME = "maslak-alert-sounds";
const STORE = "sounds";

export const DEFAULT_SETTINGS: AlertSettings = { enabled: true, delayValue: 1, delayUnit: "min", order: "random" };

export function delayMs(s: AlertSettings) {
  const v = Math.min(Math.max(Number.isFinite(s.delayValue) ? s.delayValue : 1, 1), s.delayUnit === "min" ? 120 : 3600);
  return v * (s.delayUnit === "min" ? 60_000 : 1_000);
}

function loadSettings(): AlertSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

// Small store for useSyncExternalStore: the server renders the defaults, the browser the saved values.
let cached: AlertSettings | null = null;
const listeners = new Set<() => void>();

export function getSettings(): AlertSettings {
  return (cached ??= loadSettings());
}

export function getServerSettings(): AlertSettings {
  return DEFAULT_SETTINGS;
}

export function subscribeSettings(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function saveSettings(s: AlertSettings) {
  cached = s;
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch {}
  listeners.forEach((fn) => fn());
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).finally(() => db.close());
}

export async function listSounds(): Promise<AlertSound[]> {
  try { return (await withStore<AlertSound[]>("readonly", (s) => s.getAll())) ?? []; } catch { return []; }
}

/** Returns an Arabic error message, or null when the file was added. */
export async function addSound(file: File, count: number): Promise<string | null> {
  if (count >= MAX_SOUNDS) return `الحد الأقصى ${MAX_SOUNDS} أصوات.`;
  if (!file.type.startsWith("audio/")) return `«${file.name}» ليس ملفًا صوتيًا.`;
  if (file.size > MAX_SOUND_BYTES) return `«${file.name}» أكبر من 5 ميجابايت.`;
  const sound: AlertSound = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: file.name, blob: file };
  try { await withStore("readwrite", (s) => s.put(sound)); return null; } catch { return "تعذّر حفظ الصوت في المتصفح."; }
}

export async function removeSound(id: string) {
  try { await withStore("readwrite", (s) => s.delete(id)); } catch {}
}

/** Short double beep when the student has not added any sound. */
export function beep() {
  try {
    const ctx = new AudioContext();
    [0, 0.45].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.value = 0.15;
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.3);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch {}
}

let playing: HTMLAudioElement | null = null;

export function playSound(sound: AlertSound | null) {
  stopSound();
  if (!sound) return beep();
  const url = URL.createObjectURL(sound.blob);
  playing = new Audio(url);
  playing.onended = () => URL.revokeObjectURL(url);
  playing.play().catch(() => beep());
}

export function stopSound() {
  if (playing) {
    playing.pause();
    playing = null;
  }
}
