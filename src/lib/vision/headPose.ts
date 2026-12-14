// Head angles from 6 face landmarks, as in the Python demo (cv2.solvePnP + Rodrigues + the same Euler formulas).
// solvePnP is replaced by a small Levenberg-Marquardt fit of the same pinhole model (focal = width,
// centre = image centre, no distortion); tests compare it with OpenCV on generated faces.

export const PNP_IDX = [1, 152, 33, 263, 61, 291]; // nose tip, chin, eye corners, mouth corners
const MODEL: [number, number, number][] = [
  [0, 0, 0], [0, -63.6, -12.5], [-43.3, 32.7, -26], [43.3, 32.7, -26], [-28.9, -28.9, -24.1], [28.9, -28.9, -24.1],
];

type Mat3 = number[]; // row-major 3x3

export function rodrigues(r: number[]): Mat3 {
  const th = Math.hypot(r[0], r[1], r[2]);
  if (th < 1e-12) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const [x, y, z] = [r[0] / th, r[1] / th, r[2] / th];
  const c = Math.cos(th), s = Math.sin(th), C = 1 - c;
  return [
    c + x * x * C, x * y * C - z * s, x * z * C + y * s,
    y * x * C + z * s, c + y * y * C, y * z * C - x * s,
    z * x * C - y * s, z * y * C + x * s, c + z * z * C,
  ];
}

function project(p: number[], w: number, h: number): number[] {
  const R = rodrigues(p.slice(0, 3));
  const out: number[] = [];
  for (const [X, Y, Z] of MODEL) {
    const x = R[0] * X + R[1] * Y + R[2] * Z + p[3];
    const y = R[3] * X + R[4] * Y + R[5] * Z + p[4];
    const z = R[6] * X + R[7] * Y + R[8] * Z + p[5];
    out.push((w * x) / z + w / 2, (w * y) / z + h / 2);
  }
  return out;
}

function solve6(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    if (Math.abs(M[piv][c]) < 1e-15) return null;
    [M[c], M[piv]] = [M[piv], M[c]];
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c] / M[c][c];
      for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((row, i) => row[n] / row[i]);
}

/** pts: the 6 PNP_IDX landmarks in pixels. Returns [yaw, pitch, roll] in degrees (same signs as the demo). */
export function headAngles(pts: [number, number][], w: number, h: number): [number, number, number] {
  const obs = pts.flat();
  const eyeDist = Math.hypot(pts[3][0] - pts[2][0], pts[3][1] - pts[2][1]) || 1;
  const z0 = (w * 86.6) / eyeDist;
  // start facing the camera (model y is up, image y is down: 180 degrees about x)
  let p = [Math.PI, 0, 0, ((pts[0][0] - w / 2) * z0) / w, ((pts[0][1] - h / 2) * z0) / w, z0];
  const err = (q: number[]) => { const e = project(q, w, h); let s = 0; for (let i = 0; i < 12; i++) s += (e[i] - obs[i]) ** 2; return s; };
  let lambda = 1e-3, cur = err(p);
  for (let it = 0; it < 100; it++) {
    const e = project(p, w, h);
    const r = e.map((v, i) => v - obs[i]);
    const J: number[][] = Array.from({ length: 12 }, () => new Array(6).fill(0));
    for (let k = 0; k < 6; k++) {
      const d = k < 3 ? 1e-6 : 1e-4 * Math.max(1, Math.abs(p[k]));
      const q = [...p]; q[k] += d;
      const e2 = project(q, w, h);
      for (let i = 0; i < 12; i++) J[i][k] = (e2[i] - e[i]) / d;
    }
    const A = Array.from({ length: 6 }, (_, a) => Array.from({ length: 6 }, (_, b) => J.reduce((s, row) => s + row[a] * row[b], 0)));
    const g = Array.from({ length: 6 }, (_, a) => -J.reduce((s, row, i) => s + row[a] * r[i], 0));
    let improved = false;
    for (let tries = 0; tries < 10 && !improved; tries++) {
      const Ad = A.map((row, i) => row.map((v, j) => (i === j ? v * (1 + lambda) : v)));
      const step = solve6(Ad, g);
      if (!step) { lambda *= 10; continue; }
      const q = p.map((v, i) => v + step[i]);
      const qe = err(q);
      if (qe < cur) {
        const done = cur - qe < 1e-12 * (1 + cur);
        p = q; cur = qe; lambda = Math.max(lambda / 10, 1e-12); improved = true;
        if (done) it = 100;
      } else lambda *= 10;
    }
    if (!improved) break;
  }
  const R = rodrigues(p.slice(0, 3));
  const deg = 180 / Math.PI;
  const sy = Math.hypot(R[0], R[3]);
  let pitch = Math.atan2(R[7], R[8]) * deg;
  const yaw = Math.atan2(-R[6], sy) * deg;
  const roll = Math.atan2(R[3], R[0]) * deg;
  pitch = ((((pitch + 180) % 360) + 360) % 360) - 180;
  if (pitch > 90) pitch -= 180;
  else if (pitch < -90) pitch += 180;
  return [yaw, -pitch, roll];
}
