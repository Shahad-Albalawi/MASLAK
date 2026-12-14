// Evaluation mode of the study room: the student marks what she is REALLY doing while the camera runs,
// every frame is logged as numbers only, and this report compares the labels with the room's decisions.
// Port of evaluate_recording.py (team repo); the CSV uses the same columns, so the Python script reads it too.

export type TrueLabel = "" | "focused" | "phone" | "distracted" | "sleepy";
export const LABELS: { key: string; label: TrueLabel; ar: string }[] = [
  { key: "1", label: "focused", ar: "مركّزة" },
  { key: "2", label: "phone", ar: "على الجوال" },
  { key: "3", label: "distracted", ar: "مشتّتة" },
  { key: "4", label: "sleepy", ar: "نعسانة" },
  { key: "0", label: "", ar: "بدون تصنيف" },
];

export type EvalRow = {
  t: number;              // seconds
  true_label: TrueLabel;
  tracked: number;        // 1 when a face or hands are seen
  face_present: number;
  p_distracted: number;
  distracted: number;     // the model's instant decision
  reason: string;
  distracted_10s: number; // the 10-second rule shown on screen
  eyes_closed: number;
  perclos: number;
  perclos_ready: number;
  phone_present: number;
  hand_obj: number;
  writing: number;
  alert: number;          // 1 on the frame where the room's alert fired
};

export const EVAL_COLUMNS: (keyof EvalRow)[] = [
  "t", "true_label", "tracked", "face_present", "p_distracted", "distracted", "reason",
  "distracted_10s", "eyes_closed", "perclos", "perclos_ready", "phone_present", "hand_obj", "writing", "alert",
];

export const MAX_DT = 0.5;           // frames further apart are a gap (tab hidden, camera stalled): not counted
export const CURRENT_PERCLOS = 0.2;  // level used by the study room

export function toCsv(rows: EvalRow[]) {
  const esc = (v: unknown) => { const s = String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [EVAL_COLUMNS.join(","), ...rows.map((r) => EVAL_COLUMNS.map((c) => esc(r[c])).join(","))].join("\n") + "\n";
}

/** How long each frame lasts: until the next one, unless that is a gap. */
function durations(rows: EvalRow[]) {
  return rows.map((r, i) => {
    const next = rows[i + 1];
    const dt = next ? Math.max(0, next.t - r.t) : 0;
    return dt <= MAX_DT ? dt : 0;
  });
}

const ratio = (a: number, b: number) => (b > 0 ? a / b : null);

export type Confusion = { tn: number; fp: number; fn: number; tp: number; recallFocused: number | null; recallDistracted: number | null; balanced: number | null; f1Focused: number; f1Distracted: number; met: boolean };
export type EvalReport = {
  minutes: number;
  labelled: Record<string, number>; // minutes per label
  focus: { instant: Confusion; rule10s: Confusion } | null;
  phone: { detected: number; total: number; share: number | null; falseSeconds: number; focusedSeconds: number };
  drowsy: { level: number; recall: number | null; falsePerHour: number | null; f1Sleepy: number; f1Awake: number }[];
  alerts: { fired: number; whileFocused: number; whileNotFocused: number; perHourFocused: number | null; met: boolean | null };
  speed: { medianMs: number; p95Ms: number; fps: number; met: boolean } | null;
};

function confusion(tn: number, fp: number, fn: number, tp: number): Confusion {
  const recallDistracted = ratio(tp, tp + fn), recallFocused = ratio(tn, tn + fp);
  const balanced = recallDistracted !== null && recallFocused !== null ? (recallFocused + recallDistracted) / 2 : null;
  const f1Focused = tn ? (2 * tn) / (2 * tn + fn + fp) : 0, f1Distracted = tp ? (2 * tp) / (2 * tp + fn + fp) : 0;
  return { tn, fp, fn, tp, recallFocused, recallDistracted, balanced, f1Focused, f1Distracted, met: (balanced ?? 0) > 0.88 && Math.min(f1Focused, f1Distracted) >= 0.85 };
}

/** Count rising edges: a new episode starts. */
function episodes(mask: boolean[]) {
  let n = 0;
  mask.forEach((m, i) => { if (m && (i === 0 || !mask[i - 1])) n += 1; });
  return n;
}

export function evaluate(rows: EvalRow[]): EvalReport {
  const dt = durations(rows);
  const sum = (pred: (r: EvalRow, i: number) => boolean) => rows.reduce((a, r, i) => a + (pred(r, i) ? dt[i] : 0), 0);
  const labelled: Record<string, number> = {};
  rows.forEach((r, i) => { const k = r.true_label || "(no label)"; labelled[k] = (labelled[k] ?? 0) + dt[i] / 60; });

  // 1. focus: labelled focused / phone / distracted while tracked
  const inFocus = (r: EvalRow) => r.tracked === 1 && (r.true_label === "focused" || r.true_label === "phone" || r.true_label === "distracted");
  const truth = (r: EvalRow) => r.true_label !== "focused";
  const conf = (col: "distracted" | "distracted_10s") => confusion(
    sum((r) => inFocus(r) && !truth(r) && r[col] !== 1), sum((r) => inFocus(r) && !truth(r) && r[col] === 1),
    sum((r) => inFocus(r) && truth(r) && r[col] !== 1), sum((r) => inFocus(r) && truth(r) && r[col] === 1));
  const focus = sum(inFocus) > 0 ? { instant: conf("distracted"), rule10s: conf("distracted_10s") } : null;

  // 2. phone
  const seen = (r: EvalRow) => r.phone_present === 1 || r.hand_obj === 1;
  const total = sum((r) => r.true_label === "phone"), detected = sum((r) => r.true_label === "phone" && seen(r));
  const phone = { detected, total, share: ratio(detected, total), falseSeconds: sum((r) => r.true_label === "focused" && seen(r)), focusedSeconds: sum((r) => r.true_label === "focused") };

  // 3. drowsiness: sweep the PERCLOS level
  const awake = (r: EvalRow) => r.true_label === "focused" || r.true_label === "phone" || r.true_label === "distracted";
  const ready = (r: EvalRow) => r.perclos_ready === 1;
  const awakeH = sum((r) => awake(r) && ready(r)) / 3600;
  const drowsy: EvalReport["drowsy"] = [];
  if (sum((r) => r.true_label === "sleepy") > 0 || awakeH > 0) {
    for (let k = 0; k < 9; k++) {
      const level = Math.round((0.1 + k * 0.05) * 100) / 100;
      const pred = (r: EvalRow) => ready(r) && r.perclos >= level;
      const tp = sum((r) => r.true_label === "sleepy" && ready(r) && pred(r)), fn = sum((r) => r.true_label === "sleepy" && ready(r) && !pred(r));
      const fp = sum((r) => awake(r) && ready(r) && pred(r)), tn = sum((r) => awake(r) && ready(r) && !pred(r));
      const fa = episodes(rows.map((r) => pred(r) && awake(r)));
      drowsy.push({ level, recall: ratio(tp, tp + fn), falsePerHour: awakeH ? fa / awakeH : null, f1Sleepy: tp ? (2 * tp) / (2 * tp + fn + fp) : 0, f1Awake: tn ? (2 * tn) / (2 * tn + fn + fp) : 0 });
    }
  }

  // 4. alerts the room really fired, against what the student was really doing
  const fired = rows.filter((r) => r.alert === 1);
  const whileFocused = fired.filter((r) => r.true_label === "focused").length;
  const whileNotFocused = fired.filter((r) => r.true_label === "phone" || r.true_label === "distracted" || r.true_label === "sleepy").length;
  const focH = sum((r) => r.true_label === "focused" && r.tracked === 1) / 3600;
  const perHourFocused = focH ? whileFocused / focH : null;
  const alerts = { fired: fired.length, whileFocused, whileNotFocused, perHourFocused, met: perHourFocused === null ? null : perHourFocused <= 2 };

  // 5. speed: time between frames (the whole loop), pauses left out
  const gaps = rows.slice(1).map((r, i) => (r.t - rows[i].t) * 1000).filter((m) => m > 0 && m < 5000).sort((a, b) => a - b);
  const q = (p: number) => gaps[Math.min(gaps.length - 1, Math.floor(p * (gaps.length - 1) + 0.5))];
  const speed = gaps.length ? { medianMs: q(0.5), p95Ms: q(0.95), fps: 1000 / q(0.5), met: q(0.5) <= 200 } : null;

  return { minutes: dt.reduce((a, b) => a + b, 0) / 60, labelled, focus, phone, drowsy, alerts, speed };
}

/** Read a CSV written by toCsv (or by the Python recorder) back into rows. */
export function fromCsv(text: string): EvalRow[] {
  const lines = text.trim().split(/\r?\n/);
  const head = (lines.shift() ?? "").split(",");
  const split = (line: string) => {
    const out: string[] = []; let cur = "", q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"') q = true; else if (ch === ",") { out.push(cur); cur = ""; } else cur += ch;
    }
    out.push(cur);
    return out;
  };
  return lines.map((line) => {
    const v = split(line), o: Record<string, unknown> = {};
    head.forEach((h, i) => { o[h] = h === "true_label" || h === "reason" ? (v[i] ?? "") : Number(v[i] ?? 0); });
    return o as EvalRow;
  });
}

/** Several recordings as one: each file starts well after the previous one, so no frame spans two files. */
export function joinRuns(runs: EvalRow[][]): EvalRow[] {
  const out: EvalRow[] = [];
  let offset = 0;
  for (const rows of runs) {
    if (!rows.length) continue;
    const t0 = rows[0].t;
    for (const r of rows) out.push({ ...r, t: r.t - t0 + offset });
    offset = out[out.length - 1].t + 10;
  }
  return out;
}
