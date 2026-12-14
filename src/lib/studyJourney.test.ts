import { test } from "node:test";
import assert from "node:assert/strict";
import { legHours, legProgress, settle, startLeg, START } from "./studyJourney.ts";

test("leg hours follow the plan's example", () => {
  assert.equal(legHours("madinah", "riyadh"), 6);
  assert.equal(legHours("madinah", "newyork"), 14);
  assert.ok(legHours("madinah", "alula") >= 5);
});

test("progress grows with focused time and stops at 1", () => {
  const s = startLeg(START, "riyadh", 1000);
  assert.equal(legProgress(s, 1000), 0);
  assert.equal(legProgress(s, 1000 + 3 * 3600), 0.5);
  assert.equal(legProgress(s, 1000 + 99 * 3600), 1);
});

test("arriving moves the student, adds one stamp, and carries extra time to the next leg", () => {
  let s = startLeg(START, "riyadh", 0);
  s = settle(s, 7 * 3600, 123);
  assert.equal(s.current, "riyadh");
  assert.equal(s.target, null);
  assert.deepEqual(s.stamps.map((x) => x.city), ["madinah", "riyadh"]);
  assert.equal(s.legStartFocus, 6 * 3600); // the extra hour is not lost
  s = startLeg(s, "dubai", s.legStartFocus);
  assert.ok(legProgress(s, 7 * 3600) > 0);
});

test("not arrived yet: nothing changes", () => {
  const s = startLeg(START, "riyadh", 0);
  assert.equal(settle(s, 3600), s);
});
