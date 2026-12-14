import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate, toCsv, EVAL_COLUMNS, type EvalRow, type TrueLabel } from "./evalReport.ts";

const row = (t: number, true_label: TrueLabel, over: Partial<EvalRow> = {}): EvalRow => ({
  t, true_label, tracked: 1, face_present: 1, p_distracted: 0, distracted: 0, reason: "", distracted_10s: 0,
  eyes_closed: 0, perclos: 0, perclos_ready: 1, phone_present: 0, hand_obj: 0, writing: 0, alert: 0, ...over,
});
/** n frames, 0.1 s apart, starting at t0. */
const frames = (t0: number, n: number, label: TrueLabel, over: Partial<EvalRow> = {}) =>
  Array.from({ length: n }, (_, i) => row(t0 + i * 0.1, label, over));

test("focus confusion is time-weighted and gaps are not counted", () => {
  const rows = [
    ...frames(0, 100, "focused"),                         // 10 s focused, called focused
    ...frames(10, 50, "distracted", { distracted: 1 }),   // 5 s distracted, caught
    ...frames(100, 50, "distracted"),                     // after a 85 s gap: 5 s distracted, missed
  ];
  const r = evaluate(rows).focus!.instant;
  assert.ok(Math.abs(r.tn - 10) < 0.11, String(r.tn));
  assert.ok(Math.abs(r.tp - 5) < 0.11 && Math.abs(r.fn - 4.9) < 0.11, `${r.tp} ${r.fn}`);
  assert.equal(r.fp, 0);
  assert.ok(Math.abs((r.recallDistracted ?? 0) - 0.5) < 0.02);
});

test("alerts while really focused are counted per hour of focused study", () => {
  const rows = [...frames(0, 36_000, "focused"), ...frames(3600, 10, "phone")]; // one hour focused
  rows[500].alert = 1;      // a false alert
  rows[36_005].alert = 1;   // a true alert (phone)
  const a = evaluate(rows).alerts;
  assert.equal(a.fired, 2);
  assert.equal(a.whileFocused, 1);
  assert.equal(a.whileNotFocused, 1);
  assert.ok(Math.abs((a.perHourFocused ?? 0) - 1) < 0.01);
  assert.equal(a.met, true);
});

test("the PERCLOS sweep flags sleepy time and counts false drowsy episodes", () => {
  const rows = [...frames(0, 600, "sleepy", { perclos: 0.35 }), ...frames(60, 600, "focused", { perclos: 0.12 })];
  const d = evaluate(rows).drowsy;
  const at = (l: number) => d.find((x) => x.level === l)!;
  assert.equal(at(0.3).recall, 1);
  assert.equal(at(0.3).f1Awake > 0.99, true);
  assert.equal(at(0.1).falsePerHour! > 0, true);  // a level this low flags the awake minute too
});

test("the CSV keeps the columns of the Python recorder", () => {
  const csv = toCsv([row(1.5, "phone", { reason: 'a,"b"' })]);
  const [head, line] = csv.trim().split("\n");
  assert.equal(head, EVAL_COLUMNS.join(","));
  assert.ok(line.startsWith("1.5,phone,1,"));
  assert.ok(line.includes('"a,""b"""'));
});

test("CSV round trip and joined recordings keep their time apart", async () => {
  const { fromCsv, joinRuns } = await import("./evalReport.ts");
  const a = frames(100, 10, "focused"), b = frames(5, 10, "phone", { reason: "phone in hand" });
  const back = fromCsv(toCsv(b));
  assert.deepEqual(back[0], b[0]);
  const j = joinRuns([a, back]);
  assert.equal(j.length, 20);
  assert.ok(j[10].t - j[9].t >= 10);
  assert.ok(Math.abs(evaluate(j).minutes - (1.8 / 60)) < 1e-6);
});
