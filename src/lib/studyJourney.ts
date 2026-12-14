// «رحلة المذاكرة»: focused study hours (judged by the camera) move the student along a route between cities.
// Pure logic + a small browser store (no accounts yet, like the rest of the site). No video, only numbers.

export type City = { id: string; name: string; country: string; lat: number; lon: number };

export const CITIES: City[] = [
  { id: "madinah", name: "المدينة", country: "السعودية", lat: 24.47, lon: 39.61 },
  { id: "alula", name: "العُلا", country: "السعودية", lat: 26.61, lon: 37.92 },
  { id: "riyadh", name: "الرياض", country: "السعودية", lat: 24.71, lon: 46.68 },
  { id: "dubai", name: "دبي", country: "الإمارات", lat: 25.2, lon: 55.27 },
  { id: "cairo", name: "القاهرة", country: "مصر", lat: 30.04, lon: 31.24 },
  { id: "istanbul", name: "إسطنبول", country: "تركيا", lat: 41.01, lon: 28.98 },
  { id: "london", name: "لندن", country: "بريطانيا", lat: 51.51, lon: -0.13 },
  { id: "kl", name: "كوالالمبور", country: "ماليزيا", lat: 3.14, lon: 101.69 },
  { id: "tokyo", name: "طوكيو", country: "اليابان", lat: 35.68, lon: 139.69 },
  { id: "newyork", name: "نيويورك", country: "أمريكا", lat: 40.71, lon: -74.0 },
];
export const HOME = "madinah";
export const cityById = (id: string) => CITIES.find((c) => c.id === id)!;

/** Great-circle distance in km. */
export function distanceKm(a: City, b: City) {
  const r = Math.PI / 180, R = 6371;
  const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Focused hours a leg costs: 5 h to start, plus 1 h for every 1,100 km (Madinah→Riyadh 6 h, Madinah→New York 14 h). */
export function legHours(from: string, to: string) {
  return Math.round(5 + distanceKm(cityById(from), cityById(to)) / 1100);
}

export type Stamp = { city: string; at: number };
export type JourneyState = {
  current: string;            // city the student is in
  target: string | null;      // where she is flying to
  legStartFocus: number;      // total focused seconds when this leg started
  stamps: Stamp[];            // cities reached, oldest first
  demoSeconds: number;        // try-mode hours, kept apart from real focus time
};
export const START: JourneyState = { current: HOME, target: null, legStartFocus: 0, stamps: [{ city: HOME, at: 0 }], demoSeconds: 0 };

/** Progress of the current leg, 0..1 (1 = arrived). */
export function legProgress(s: JourneyState, totalFocus: number) {
  if (!s.target) return 0;
  const need = legHours(s.current, s.target) * 3600;
  return Math.max(0, Math.min(1, (totalFocus - s.legStartFocus) / need));
}

export function startLeg(s: JourneyState, to: string, totalFocus: number): JourneyState {
  if (to === s.current) return s;
  return { ...s, target: to, legStartFocus: totalFocus };
}

/** If the leg is complete, land: the target becomes the current city and a stamp is added. */
export function settle(s: JourneyState, totalFocus: number, now = Date.now()): JourneyState {
  if (!s.target || legProgress(s, totalFocus) < 1) return s;
  const used = s.legStartFocus + legHours(s.current, s.target) * 3600;
  const stamps = s.stamps.some((x) => x.city === s.target) ? s.stamps : [...s.stamps, { city: s.target, at: now }];
  return { ...s, current: s.target, target: null, legStartFocus: used, stamps };
}

// ---------------------------------------------------------------- browser store
const KEY = "maslak-study-journey-v1";
const listeners = new Set<() => void>();
let cache: JourneyState | null = null;

function read(): JourneyState {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : null;
    cache = v && typeof v.current === "string" && Array.isArray(v.stamps) ? { ...START, ...v } : START;
  } catch {
    cache = START;
  }
  return cache!;
}

export function saveJourney(s: JourneyState) {
  cache = s;
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
  listeners.forEach((fn) => fn());
}
export const getJourney = () => read();
export const getServerJourney = () => START;
export function subscribeJourney(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
