// The browser port checked against the ORIGINAL Python code (fixtures/make_fixtures.py).
// Run: node --test src/lib/vision/*.test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Forest, type ForestJson } from "./forest.ts";
import { eyeBox, EYE_A, greyFromRGBA, resizePil } from "./eyeCrop.ts";
import { TimeWeightedPerclos } from "./perclos.ts";
import { WritingDetector, gazeDirection, headPose, studyRoomDecision, type Gaze, type Pose } from "./focusRules.ts";

const load = (f: string) => JSON.parse(readFileSync(new URL(`./${f}`, import.meta.url), "utf8"));
const fx = (f: string) => load(`fixtures/${f}`);
const toLm = (o: Record<string, [number, number]>) => {
  const lm: { x: number; y: number }[] = [];
  for (const [k, [x, y]] of Object.entries(o)) lm[+k] = { x, y };
  return lm;
};

test("focus forest = scikit-learn predict_proba (1000 rows)", () => {
  const forest = new Forest(load("../../../public/models/focus_forest.json") as ForestJson);
  const { rows, p, threshold } = fx("forest.json");
  let worst = 0, flips = 0;
  rows.forEach((r: number[], i: number) => {
    const q = forest.predict(r);
    worst = Math.max(worst, Math.abs(q - p[i]));
    if ((q >= threshold) !== (p[i] >= threshold)) flips++;
  });
  console.log(`largest difference ${worst.toExponential(2)}, decisions changed ${flips}`);
  assert.ok(worst < 1e-5);
  assert.equal(flips, 0);
});

test("eye box = crop_eye", () => {
  for (const c of fx("eye.json").boxes) {
    const b = eyeBox(toLm(c.lm), EYE_A, 640, 480);
    assert.deepEqual(b ? [b.x0, b.y0, b.x1, b.y1] : null, c.box);
  }
});

test("grey = cv2.cvtColor BGR2GRAY", () => {
  const { rgb, grey } = fx("eye.json");
  const px = new Uint8Array(rgb.length * 4);
  rgb.forEach((c: number[], i: number) => px.set([...c, 255], i * 4));
  assert.deepEqual([...greyFromRGBA(px, rgb.length)], grey);
});

test("64x64 resize = PIL BILINEAR (exact pixels)", () => {
  for (const c of fx("eye.json").resize) {
    assert.deepEqual([...resizePil(Uint8Array.from(c.src), c.w, c.h, 64, 64)], c.out, `${c.w}x${c.h}`);
  }
});

test("PERCLOS = TimeWeightedPerclos", () => {
  const m = new TimeWeightedPerclos(60, 0.3, 20); // the fixture was made with these values
  for (const [t, closed, perclos, observed, ready, drowsy] of fx("perclos.json")) {
    const r = m.update(closed, t);
    assert.ok(Math.abs(r.perclos - perclos) < 1e-9 && Math.abs(r.observedSeconds - observed) < 1e-9, `t=${t}`);
    assert.equal(r.ready, ready);
    assert.equal(r.drowsy, drowsy);
  }
});

test("writing detector = WritingDetector", () => {
  const w = new WritingDetector();
  let positives = 0;
  for (const [t, hands, writing] of fx("writing.json")) {
    assert.equal(w.update(hands, t), writing, `t=${t}`);
    positives += +writing;
  }
  assert.ok(positives > 0, "fixture should contain writing");
});

test("gaze, head pose and study-room decision = Python", () => {
  const r = fx("rules.json");
  for (const c of r.gaze) assert.equal(gazeDirection(toLm(c.lm), c.closed), c.gaze);
  for (const [y, p, pose] of r.pose) assert.equal(headPose(y, p), pose);
  for (const [a, d, why] of r.decision) {
    const o = studyRoomDecision(a[0], a[1] as Pose, a[2] as Gaze, a[3], a[4], a[5]);
    assert.equal(o.distracted, d);
    assert.equal(o.reason, why);
  }
});
