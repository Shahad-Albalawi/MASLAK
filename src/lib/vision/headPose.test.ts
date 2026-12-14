// node --test src/lib/vision/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { headAngles } from "./headPose.ts";

// 200 generated faces (random yaw/pitch/roll, 1 px landmark noise) made by fixtures/pnp_fixture.py.
const fx = JSON.parse(readFileSync(new URL("./fixtures/pnp.json", import.meta.url), "utf8"));
const median = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1];
const ours = fx.cases.map((c: { pts: [number, number][] }) => headAngles(c.pts, fx.w, fx.h));

test("same answer as OpenCV solvePnP when OpenCV finds the normal (not mirrored) pose", () => {
  let worst = 0, n = 0;
  fx.cases.forEach((c: { cv: number[] }, k: number) => {
    if (Math.abs(c.cv[2]) > 90) return; // OpenCV fell into the mirrored solution (roll near 180)
    n++;
    for (let i = 0; i < 3; i++) worst = Math.max(worst, Math.abs(ours[k][i] - c.cv[i]));
  });
  console.log(`${n} faces, largest difference ${worst.toFixed(4)} degrees`);
  assert.ok(worst < 0.05);
});

test("closer to the true pose than OpenCV, and never mirrored", () => {
  const errOurs: number[] = [], errCv: number[] = [];
  fx.cases.forEach((c: { cv: number[]; truth: number[] }, k: number) => {
    errOurs.push(Math.max(...[0, 1, 2].map((i) => Math.abs(ours[k][i] - c.truth[i]))));
    errCv.push(Math.max(...[0, 1, 2].map((i) => Math.abs(c.cv[i] - c.truth[i]))));
  });
  console.log(`median error vs truth: ours ${median(errOurs).toFixed(2)}, OpenCV ${median(errCv).toFixed(2)}; worst ours ${Math.max(...errOurs).toFixed(2)}`);
  assert.ok(median(errOurs) <= median(errCv));
  assert.ok(Math.max(...errOurs) < 25);
});
