// YOLO11n phone/head model (team's best.pt exported to ONNX, 640x640). Decoding only, no browser APIs,
// so it runs inside the worker and in tests. Output [1, 6, 8400]: cx, cy, w, h, phone score, head score.

export const YOLO_SIZE = 640;
const ANCHORS = 8400;
export const YOLO_MIN_CONF = 0.25; // same as the Python demo's predict(conf=0.25)
const IOU = 0.7;                   // ultralytics default NMS overlap

export type Letterbox = { scale: number; padX: number; padY: number };
export type PhoneResult = { conf: number; boxes: [number, number, number, number][] }; // boxes in frame pixels

export function letterbox(w: number, h: number): Letterbox & { nw: number; nh: number } {
  const scale = Math.min(YOLO_SIZE / w, YOLO_SIZE / h);
  const nw = Math.round(w * scale), nh = Math.round(h * scale);
  return { scale, nw, nh, padX: (YOLO_SIZE - nw) >> 1, padY: (YOLO_SIZE - nh) >> 1 };
}

function iou(a: number[], b: number[]) {
  const ix = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0]));
  const iy = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const inter = ix * iy;
  return inter / ((a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter || 1);
}

/** Phone boxes (score >= 0.25, after NMS) mapped back to frame pixels, and the best phone score. */
export function decodePhones(out: Float32Array, lb: Letterbox): PhoneResult {
  let best = 0;
  const cand: { s: number; b: [number, number, number, number] }[] = [];
  for (let j = 0; j < ANCHORS; j++) {
    const s = out[4 * ANCHORS + j];
    if (s > best) best = s;
    if (s < YOLO_MIN_CONF) continue;
    const cx = out[j], cy = out[ANCHORS + j], w = out[2 * ANCHORS + j], h = out[3 * ANCHORS + j];
    cand.push({ s, b: [
      (cx - w / 2 - lb.padX) / lb.scale, (cy - h / 2 - lb.padY) / lb.scale,
      (cx + w / 2 - lb.padX) / lb.scale, (cy + h / 2 - lb.padY) / lb.scale,
    ] });
  }
  cand.sort((a, b) => b.s - a.s);
  const keep: typeof cand = [];
  for (const c of cand) if (keep.every((k) => iou(k.b, c.b) <= IOU)) keep.push(c);
  return { conf: best, boxes: keep.map((k) => k.b) };
}
