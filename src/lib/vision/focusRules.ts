// Focus inputs and study-room rules, ported from all_in_one_demo.py (same names and numbers).

export const PHONE_MIN_CONF = 0.6;  // in the CSV, phone_present = 1 exactly when phone_conf >= 0.60
export const HEAD_TURN_DEG = 15;
export const HEAD_DOWN_DEG = 12;
export const ANGLE_SCALE = 0.0014;  // our degrees -> the CSV's tiny angle numbers (approximation)
export const GAZE_X = 0.12;
export const GAZE_Y = 0.1;
export const CALIB_FRAMES = 20;     // first 20 face frames = this person's "looking at the screen"
export const FOCUS_WINDOW_S = 10;   // distracted only if it covers most of the last 10 s (plan)
export const FOCUS_ALERT_SHARE = 0.8;
export const AWAY_S = 10;           // no face and no hands for 10 s = away

const GRIP_MAX = 0.45, WRITE_WINDOW_S = 3, WRITE_GRIP_SHARE = 0.5, WRITE_STEP_MIN = 0.004, WRITE_STEP_MAX = 0.15;

type P = { x: number; y: number };
const L_EYE = { out: 33, in: 133, top: 159, bot: 145, iris: 468 };
const R_EYE = { out: 263, in: 362, top: 386, bot: 374, iris: 473 };

export type Gaze = "center" | "top_left" | "top_right" | "bottom_left" | "bottom_right" | "none";
export type Pose = "forward" | "left" | "right" | "down" | "none";

export function gazeDirection(lm: P[], eyesClosed: boolean): Gaze {
  if (eyesClosed) return "none";
  let sx = 0, sy = 0;
  for (const e of [L_EYE, R_EYE]) {
    const ew = Math.abs(lm[e.in].x - lm[e.out].x) || 1e-6;
    const cx = (lm[e.in].x + lm[e.out].x) / 2, cy = (lm[e.top].y + lm[e.bot].y) / 2;
    sx += (lm[e.iris].x - cx) / ew;
    sy += (lm[e.iris].y - cy) / ew;
  }
  const mx = sx / 2, my = sy / 2;
  if (Math.abs(mx) <= GAZE_X && Math.abs(my) <= GAZE_Y) return "center";
  return `${my < 0 ? "top" : "bottom"}_${mx < 0 ? "left" : "right"}` as Gaze;
}

export function headPose(yaw: number, pitch: number): Pose {
  if (pitch < -HEAD_DOWN_DEG) return "down";
  if (yaw < -HEAD_TURN_DEG) return "left";
  if (yaw > HEAD_TURN_DEG) return "right";
  return "forward";
}

function median(a: number[]) {
  const s = [...a].sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Writing = a hand in pen grip whose index fingertip makes small, steady movements. */
export class WritingDetector {
  private hist: [number, boolean, number | null, number | null, number | null][] = [];

  /** hands: 21 [x, y] pixel points per hand. */
  update(hands: [number, number][][], now: number): boolean {
    let best: [number, number, number, number] | null = null;
    for (const p of hands) {
      const size = Math.hypot(p[0][0] - p[9][0], p[0][1] - p[9][1]) || 1;
      const grip = Math.hypot(p[4][0] - p[8][0], p[4][1] - p[8][1]) / size;
      if (best === null || grip < best[0]) best = [grip, p[8][0], p[8][1], size];
    }
    this.hist.push(best === null ? [now, false, null, null, null] : [now, best[0] < GRIP_MAX, best[1], best[2], best[3]]);
    while (this.hist.length && now - this.hist[0][0] > WRITE_WINDOW_S) this.hist.shift();
    if (this.hist.length < 5 || now - this.hist[0][0] < WRITE_WINDOW_S * 0.6) return false;
    if (this.hist.filter((h) => h[1]).length / this.hist.length < WRITE_GRIP_SHARE) return false;
    const steps: number[] = [];
    let prev: [number, number] | null = null;
    for (const [, , x, y, size] of this.hist) {
      if (x !== null && prev !== null) steps.push(Math.hypot(x - prev[0], y! - prev[1]) / size!);
      prev = x !== null ? [x, y!] : null;
    }
    if (steps.length < 3) return false;
    const med = median(steps);
    return med >= WRITE_STEP_MIN && med <= WRITE_STEP_MAX;
  }
}

/** Final decision for a study room on top of the focus model (trained on students looking at a screen). */
export function studyRoomDecision(modelDistracted: boolean, pose: Pose, gaze: Gaze, writing: boolean,
  handOnPhone: boolean, phoneSeen: boolean): { distracted: boolean; reason: string } {
  if (handOnPhone) return { distracted: true, reason: "phone in hand" };
  if (writing) return { distracted: false, reason: "writing" };
  if (!phoneSeen && (pose === "down" || gaze === "bottom_left" || gaze === "bottom_right"))
    return { distracted: false, reason: "studying at desk" };
  return { distracted: modelDistracted, reason: modelDistracted ? "model: distracted" : "model: focused" };
}

/** A hand point inside a phone box grown by 25% on each side. */
export function handOnPhone(boxes: [number, number, number, number][], hands: [number, number][][]): boolean {
  for (const [x1, y1, x2, y2] of boxes) {
    const mx = (x2 - x1) * 0.25, my = (y2 - y1) * 0.25;
    for (const h of hands) for (const [px, py] of h)
      if (x1 - mx <= px && px <= x2 + mx && y1 - my <= py && py <= y2 + my) return true;
  }
  return false;
}

export type FocusInputs = {
  facePresent: boolean; faces: number; faceConf: number; yaw: number; pitch: number; roll: number;
  hands: number; handObj: boolean; phoneConf: number; gaze: Gaze; pose: Pose;
};

/** One model row, in the order of the model's feature list. */
export function buildRow(features: string[], i: FocusInputs): number[] {
  const phonePresent = i.phoneConf >= PHONE_MIN_CONF;
  const x: Record<string, number> = {
    face_present: +i.facePresent, no_of_face: i.faces, face_conf: i.faceConf,
    head_pitch: i.pitch * ANGLE_SCALE, head_yaw: i.yaw * ANGLE_SCALE, head_roll: i.roll * ANGLE_SCALE,
    hand_count: i.hands, hand_obj_interaction: +i.handObj, phone_present: +phonePresent,
    phone_conf: phonePresent ? i.phoneConf : 0, gaze_on_screen: +(i.gaze === "center"),
  };
  for (const g of ["bottom_left", "bottom_right", "center", "none", "top_left", "top_right"]) x[`gaze_${g}`] = +(i.gaze === g);
  for (const p of ["down", "forward", "left", "none", "right"]) x[`pose_${p}`] = +(i.pose === p);
  return features.map((f) => {
    if (!(f in x)) throw new Error(`unknown model input ${f}`);
    return x[f];
  });
}

/** "Distracted" only when it covers >= 80% of the last 10 s (and the window is ~full). */
export class FocusWindow {
  private hist: [number, boolean][] = [];
  clear() { this.hist = []; }
  update(now: number, distracted: boolean): boolean {
    this.hist.push([now, distracted]);
    while (this.hist.length && now - this.hist[0][0] > FOCUS_WINDOW_S) this.hist.shift();
    const share = this.hist.filter((h) => h[1]).length / this.hist.length;
    return now - this.hist[0][0] >= FOCUS_WINDOW_S * 0.9 && share >= FOCUS_ALERT_SHARE;
  }
}
