// «ذاكر حول العالم» — Study Travel. Verified focus time (camera, study room) moves the student
// between any two places on Earth. Pure logic + a small browser store (no accounts yet).
// Privacy: places stay in this browser; nothing here is sent to other students.

export type Place = { name: string; country: string; countryCode: string; lat: number; lon: number };

export type Mode = "road" | "flight";
export type Estimate = { km: number; mode: Mode; hours: number };

/** Great-circle distance in km. */
export function distanceKm(a: Pick<Place, "lat" | "lon">, b: Pick<Place, "lat" | "lon">) {
  const r = Math.PI / 180, R = 6371;
  const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Travel time is NOT the distance: short trips go by road, longer ones by plane.
export const ROAD_MAX_KM = 300;   // up to ~3¾ h of driving; beyond that a flight is faster
export const ROAD_KMH = 80;          // average road speed
export const FLIGHT_KMH = 800;       // average cruise speed
export const FLIGHT_EXTRA_H = 0.75;  // taxi, climb and descent

/** Distance, travel mode and travel time; the student studies that many hours to arrive (rounded to 15 min, at least 30 min). */
export function estimate(a: Place, b: Place): Estimate {
  const km = distanceKm(a, b);
  const mode: Mode = km <= ROAD_MAX_KM ? "road" : "flight";
  const raw = mode === "road" ? km / ROAD_KMH : FLIGHT_EXTRA_H + km / FLIGHT_KMH;
  const hours = Math.max(0.5, Math.round(raw * 4) / 4);
  return { km: Math.round(km), mode, hours };
}

/** A point along the great circle from a to b, t in 0..1 (for the globe's route and the traveller). */
export function along(a: Place, b: Place, t: number): [number, number] {
  const r = Math.PI / 180;
  const φ1 = a.lat * r, λ1 = a.lon * r, φ2 = b.lat * r, λ2 = b.lon * r;
  const d = distanceKm(a, b) / 6371;
  if (d < 1e-9) return [a.lat, a.lon];
  const A = Math.sin((1 - t) * d) / Math.sin(d), B = Math.sin(t * d) / Math.sin(d);
  const x = A * Math.cos(φ1) * Math.cos(λ1) + B * Math.cos(φ2) * Math.cos(λ2);
  const y = A * Math.cos(φ1) * Math.sin(λ1) + B * Math.cos(φ2) * Math.sin(λ2);
  const z = A * Math.sin(φ1) + B * Math.sin(φ2);
  return [Math.atan2(z, Math.hypot(x, y)) / r, Math.atan2(y, x) / r];
}

export type Journey = { from: Place; to: Place; est: Estimate; startFocus: number; startedAt: number };
export type Trip = { from: Place; to: Place; km: number; hours: number; mode: Mode; startedAt?: number; arrivedAt: number };
/** Time spent studying while staying in a country (focus seconds, "to" open while still there). */
export type Stay = { code: string; from: number; to: number | null };
export type TravelState = {
  home: Place | null;            // where the student is now (start of the next journey)
  journey: Journey | null;
  history: Trip[];               // newest first
  demoSeconds: number;           // try-mode hours, apart from real focus time
  stays: Stay[];                 // study done in each country after arriving: unlocks its landmarks
};
export const EMPTY_TRAVEL: TravelState = { home: null, journey: null, history: [], demoSeconds: 0, stays: [] };

export function progress(s: TravelState, totalFocus: number) {
  const j = s.journey;
  if (!j) return 0;
  return Math.max(0, Math.min(1, (totalFocus - j.startFocus) / (j.est.hours * 3600)));
}

export function begin(s: TravelState, from: Place, to: Place, totalFocus: number, now = Date.now()): TravelState {
  // leaving: the current stay ends, its study time stays with that country
  const stays = s.stays.map((x) => (x.to === null ? { ...x, to: totalFocus } : x));
  return { ...s, home: from, stays, journey: { from, to, est: estimate(from, to), startFocus: totalFocus, startedAt: now } };
}

/** On arrival: the destination becomes home, the trip goes to history. */
export function settleTravel(s: TravelState, totalFocus: number, now = Date.now()): TravelState {
  const j = s.journey;
  if (!j || progress(s, totalFocus) < 1) return s;
  const trip: Trip = { from: j.from, to: j.to, km: j.est.km, hours: j.est.hours, mode: j.est.mode, startedAt: j.startedAt, arrivedAt: now };
  const landed = j.startFocus + j.est.hours * 3600; // time beyond the flight already counts as exploring
  const stays = [...s.stays.map((x) => (x.to === null ? { ...x, to: landed } : x)), { code: j.to.countryCode, from: landed, to: null }];
  return { ...s, home: j.to, journey: null, stays, history: [trip, ...s.history].slice(0, 100) };
}

/** Countries reached (one badge each), oldest first. */
export function badges(s: TravelState) {
  const seen = new Map<string, { code: string; country: string; at: number }>();
  for (const t of [...s.history].reverse()) {
    if (!seen.has(t.to.countryCode)) seen.set(t.to.countryCode, { code: t.to.countryCode, country: t.to.country, at: t.arrivedAt });
  }
  return [...seen.values()];
}

// ---------------------------------------------------------------- exploring a country
export const LANDMARK_STEP_H = 0.5; // every 30 min of verified study in a country uncovers one more place

/** Verified study time spent in a country after arriving there, in seconds. */
export function secondsIn(s: TravelState, code: string, totalFocus: number) {
  return s.stays.filter((x) => x.code === code).reduce((a, x) => a + Math.max(0, (x.to ?? totalFocus) - x.from), 0);
}

/** How many of a country's places are open: the first on arrival, then one per 30 min of study there. */
export function unlockedCount(s: TravelState, code: string, totalFocus: number, of: number) {
  if (!s.history.some((t) => t.to.countryCode === code)) return 0;
  return Math.min(of, 1 + Math.floor(secondsIn(s, code, totalFocus) / (LANDMARK_STEP_H * 3600)));
}

// ---------------------------------------------------------------- browser store
const KEY = "maslak-study-travel-v1";
const listeners = new Set<() => void>();
let cache: TravelState | null = null;

const isPlace = (p: unknown): p is Place =>
  !!p && typeof p === "object" && typeof (p as Place).lat === "number" && typeof (p as Place).lon === "number" && typeof (p as Place).name === "string";

function read(): TravelState {
  if (cache) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    cache = v && typeof v === "object"
      ? { home: isPlace(v.home) ? v.home : null, journey: v.journey && isPlace(v.journey.from) && isPlace(v.journey.to) ? v.journey : null,
          history: Array.isArray(v.history) ? v.history : [], demoSeconds: Number(v.demoSeconds) || 0,
          stays: Array.isArray(v.stays) ? v.stays : [] }
      : EMPTY_TRAVEL;
  } catch {
    cache = EMPTY_TRAVEL;
  }
  return cache!;
}
export function saveTravel(s: TravelState) {
  cache = s;
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
  listeners.forEach((fn) => fn());
}
export const getTravel = () => read();
export const getServerTravel = () => EMPTY_TRAVEL;
export function subscribeTravel(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
