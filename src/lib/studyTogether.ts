// «ذاكر مع أحد»: two students in one room, sharing a Pomodoro timer, their status and short cheers.
// Peer to peer (PeerJS); the public broker only introduces the two browsers. No video, no exact location.

export type Phase = "idle" | "focus" | "break";
export type Timer = {
  phase: Phase;
  endsAt: number | null;   // ms, in the clock of whoever sent it (see fromWire)
  left: number;            // ms remaining while paused / idle
  focusMin: number;
  breakMin: number;
  rounds: number;          // focus rounds finished together
  v: number;               // version: the higher one wins
};
export type Status = "studying" | "break" | "away" | "idle";
export type Msg =
  | { t: "hello"; name: string; country: string | null; tz: string }
  | { t: "timer"; timer: Timer; now: number }
  | { t: "status"; status: Status }
  | { t: "cheer"; text: string };

export const NEW_TIMER: Timer = { phase: "idle", endsAt: null, left: 25 * 60_000, focusMin: 25, breakMin: 5, rounds: 0, v: 0 };
export const CHEERS = ["أحسنت، كمّل!", "باقي القليل", "جولة ممتازة", "وقت الاستراحة يستاهل"];
export const MAX_CHEER = 80;

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no O/0, I/1/L
export function newCode(rand = Math.random) {
  return Array.from({ length: 6 }, () => ALPHABET[Math.floor(rand() * ALPHABET.length)]).join("");
}
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
export const isCode = (s: string) => s.length === 6 && [...s].every((c) => ALPHABET.includes(c));
export const peerId = (code: string) => `maslak-study-${code}`;

export function remaining(t: Timer, now: number) {
  return t.endsAt !== null ? Math.max(0, t.endsAt - now) : t.left;
}
export function start(t: Timer, now: number): Timer {
  const phase = t.phase === "idle" ? "focus" : t.phase;
  return { ...t, phase, endsAt: now + t.left, v: t.v + 1 };
}
export function pause(t: Timer, now: number): Timer {
  return { ...t, endsAt: null, left: remaining(t, now), v: t.v + 1 };
}
/** When a phase runs out: focus -> break (a round is counted), break -> next focus (paused, ready). */
export function advance(t: Timer, now: number): Timer {
  if (t.phase === "focus") return { ...t, phase: "break", rounds: t.rounds + 1, endsAt: now + t.breakMin * 60_000, left: t.breakMin * 60_000, v: t.v + 1 };
  return { ...t, phase: "focus", endsAt: null, left: t.focusMin * 60_000, v: t.v + 1 };
}
export function setLength(t: Timer, focusMin: number): Timer {
  const f = Math.min(90, Math.max(10, Math.round(focusMin)));
  return { ...t, focusMin: f, breakMin: f >= 50 ? 10 : 5, phase: "idle", endsAt: null, left: f * 60_000, v: t.v + 1 };
}

/** A timer from the other device: shift its end time by the difference between the two clocks. */
export function fromWire(t: Timer, senderNow: number, localNow: number): Timer {
  return t.endsAt === null ? t : { ...t, endsAt: t.endsAt - senderNow + localNow };
}
/** Keep the newer of two timers. */
export const newer = (a: Timer, b: Timer) => (b.v > a.v ? b : a);

/** Only accept well-formed messages from the other side; anything else is ignored. */
export function parse(raw: unknown): Msg | null {
  if (!raw || typeof raw !== "object") return null;
  const m = raw as Record<string, unknown>;
  if (m.t === "hello" && typeof m.name === "string" && typeof m.tz === "string")
    return { t: "hello", name: m.name.slice(0, 24), country: typeof m.country === "string" ? m.country.slice(0, 40) : null, tz: m.tz.slice(0, 60) };
  if (m.t === "status" && ["studying", "break", "away", "idle"].includes(m.status as string)) return { t: "status", status: m.status as Status };
  if (m.t === "cheer" && typeof m.text === "string") return { t: "cheer", text: m.text.slice(0, MAX_CHEER) };
  if (m.t === "timer" && m.timer && typeof m.now === "number") {
    const t = m.timer as Timer;
    if (["idle", "focus", "break"].includes(t.phase) && typeof t.v === "number" && typeof t.left === "number") return { t: "timer", timer: t, now: m.now };
  }
  return null;
}
