import { test } from "node:test";
import assert from "node:assert/strict";
import { NEW_TIMER, start, pause, advance, remaining, fromWire, newer, setLength, newCode, isCode, parse } from "./studyTogether.ts";

test("room codes are 6 easy-to-read characters", () => {
  const c = newCode();
  assert.ok(isCode(c), c);
  assert.equal(isCode("ABC1O0"), false); // 1, O and 0 are never used
});

test("start, pause and resume keep the remaining time", () => {
  let t = start(NEW_TIMER, 1000);
  assert.equal(t.phase, "focus");
  assert.equal(remaining(t, 1000 + 60_000), 24 * 60_000);
  t = pause(t, 1000 + 60_000);
  assert.equal(remaining(t, 999_999), 24 * 60_000);
  t = start(t, 2_000_000);
  assert.equal(remaining(t, 2_000_000), 24 * 60_000);
});

test("focus ends in a break and counts a round; the break ends in a paused focus", () => {
  let t = advance(start(NEW_TIMER, 0), 25 * 60_000);
  assert.equal(t.phase, "break");
  assert.equal(t.rounds, 1);
  assert.equal(remaining(t, 25 * 60_000), 5 * 60_000);
  t = advance(t, 30 * 60_000);
  assert.equal(t.phase, "focus");
  assert.equal(t.endsAt, null);
});

test("a timer from another device is shifted by the clock difference", () => {
  const sent = start(NEW_TIMER, 10_000);                 // sender's clock says 10 s
  const here = fromWire(sent, 10_000, 70_000);           // our clock is 60 s ahead
  assert.equal(remaining(here, 70_000), 25 * 60_000);    // same time left on both screens
});

test("the newer change wins, and lengths stay sensible", () => {
  const a = start(NEW_TIMER, 0), b = pause(a, 10);
  assert.equal(newer(a, b), b);
  assert.equal(setLength(NEW_TIMER, 5).focusMin, 10);
  assert.equal(setLength(NEW_TIMER, 50).breakMin, 10);
});

test("malformed or oversized messages are rejected or trimmed", () => {
  assert.equal(parse({ t: "evil", x: 1 }), null);
  assert.equal(parse({ t: "status", status: "hacking" }), null);
  const c = parse({ t: "cheer", text: "x".repeat(500) });
  assert.equal(c && c.t === "cheer" ? c.text.length : 0, 80);
});
