// Run: node --test src/lib/focusAlert.test.ts   (Node 23.6+ runs TypeScript directly)
import { test } from "node:test";
import assert from "node:assert/strict";
import { FocusAlert, BREAK_MS, countsAsNotFocused } from "./focusAlert.ts";

// feed one observation every 100 ms, like a slow camera loop
function run(a: FocusAlert, from: number, to: number, notFocused: boolean) {
  const fired: number[] = [];
  for (let t = from; t <= to; t += 100) if (a.update(t, notFocused)) fired.push(t);
  return fired;
}

test("fires once after the chosen delay (seconds)", () => {
  const a = new FocusAlert(10_000);
  assert.deepEqual(run(a, 0, 30_000, true), [10_000]);
  assert.equal(a.prompt, true);
});

test("fires after the chosen delay (minutes)", () => {
  const a = new FocusAlert(2 * 60_000);
  assert.deepEqual(run(a, 0, 3 * 60_000, true), [120_000]);
});

test("a short glance back (under 5 s) does not restart the timer", () => {
  const a = new FocusAlert(10_000);
  run(a, 0, 6_000, true);
  run(a, 6_100, 8_000, false);       // 2 s focused
  assert.deepEqual(run(a, 8_100, 20_000, true), [10_000]); // still counted from 0
});

test("5 s of focus restarts the timer", () => {
  const a = new FocusAlert(10_000);
  run(a, 0, 8_000, true);
  run(a, 8_100, 13_100, false);      // 5 s focused
  assert.equal(a.unfocusedMs(13_100), 0);
  assert.deepEqual(run(a, 13_200, 30_000, true), [23_200]);
});

test("back to study restarts the count", () => {
  const a = new FocusAlert(10_000);
  run(a, 0, 10_000, true);
  a.backToStudy();
  assert.equal(a.prompt, false);
  assert.deepEqual(run(a, 10_100, 25_000, true), [20_100]);
});

test("break pauses alerts for 5 minutes", () => {
  const a = new FocusAlert(10_000);
  run(a, 0, 10_000, true);
  a.takeBreak(10_000);
  assert.deepEqual(run(a, 10_100, 10_000 + BREAK_MS - 100, true), []);
  assert.deepEqual(run(a, 10_000 + BREAK_MS, 10_000 + BREAK_MS + 20_000, true), [10_000 + BREAK_MS + 10_000]);
});

test("changing the delay mid-session takes effect", () => {
  const a = new FocusAlert(60_000);
  run(a, 0, 5_000, true);
  a.delayMs = 8_000;
  assert.deepEqual(run(a, 5_100, 20_000, true), [8_000]);
});

test("the alert follows the state on screen, never rings while it shows focused", () => {
  assert.equal(countsAsNotFocused("focus"), false);
  for (const s of ["distracted", "phone", "drowsy", "away"]) assert.equal(countsAsNotFocused(s), true);
  assert.equal(countsAsNotFocused("noFace"), null);
  assert.equal(countsAsNotFocused("handsOnly"), null);
  // the model flickers between distracted and not (under 80% of 10 s), so the screen keeps showing "focus":
  // before the fix the raw frames reached the timer and it rang after the delay; now it stays quiet
  const a = new FocusAlert(60_000);
  let fired = false;
  for (let t = 0; t <= 120_000; t += 250) fired ||= a.update(t, countsAsNotFocused("focus") as boolean);
  assert.equal(fired, false);
});
