// Eye crop for the eye-state CNN, the same steps as the Python demo:
// crop_eye (Face Mesh points + margins, int pixels) -> cv2 BGR2GRAY -> PIL resize 64x64 BILINEAR -> / 255.

export const EYE_A = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246];
export const EYE_B = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398];
export const EYE_SIZE = 64;

export type Box = { x0: number; y0: number; x1: number; y1: number };

/** Same box as crop_eye(margin_x=0.35, margin_y=0.85). Returns null when the crop is too small. */
export function eyeBox(lm: { x: number; y: number }[], idx: number[], w: number, h: number): Box | null {
  const xs = idx.map((i) => Math.trunc(lm[i].x * w));
  const ys = idx.map((i) => Math.trunc(lm[i].y * h));
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const ew = Math.max(1, x1 - x0), eh = Math.max(1, y1 - y0);
  x0 = Math.max(0, Math.trunc(x0 - ew * 0.35));
  x1 = Math.min(w, Math.trunc(x1 + ew * 0.35));
  y0 = Math.max(0, Math.trunc(y0 - eh * 0.85));
  y1 = Math.min(h, Math.trunc(y1 + eh * 0.85));
  if (x1 - x0 < 5 || y1 - y0 < 5) return null;
  return { x0, y0, x1, y1 };
}

/** OpenCV's fixed-point RGB -> grey. */
export function greyFromRGBA(px: Uint8ClampedArray | Uint8Array, n: number): Uint8Array {
  const g = new Uint8Array(n);
  for (let i = 0; i < n; i++) g[i] = (px[i * 4] * 4899 + px[i * 4 + 1] * 9617 + px[i * 4 + 2] * 1868 + 8192) >> 14;
  return g;
}

// ---- PIL Image.resize(BILINEAR) for 8-bit grey images (libImaging/Resample.c) ----
const PRECISION_BITS = 32 - 8 - 2;

function coeffs(inSize: number, outSize: number) {
  const scale = inSize / outSize;
  const filterscale = Math.max(scale, 1);
  const support = 1 * filterscale; // bilinear support = 1
  const ksize = Math.ceil(support) * 2 + 1;
  const bounds: number[] = [];
  const kk = new Array<number>(outSize * ksize).fill(0);
  for (let xx = 0; xx < outSize; xx++) {
    const center = (xx + 0.5) * scale;
    const ss = 1 / filterscale;
    let xmin = Math.trunc(center - support + 0.5);
    if (xmin < 0) xmin = 0;
    let xmax = Math.trunc(center + support + 0.5);
    if (xmax > inSize) xmax = inSize;
    xmax -= xmin;
    let ww = 0;
    const k: number[] = [];
    for (let x = 0; x < xmax; x++) {
      let t = (x + xmin - center + 0.5) * ss;
      if (t < 0) t = -t;
      const wgt = t < 1 ? 1 - t : 0;
      k.push(wgt); ww += wgt;
    }
    for (let x = 0; x < xmax; x++) {
      const v = ww !== 0 ? k[x] / ww : k[x];
      kk[xx * ksize + x] = v < 0 ? Math.trunc(-0.5 + v * (1 << PRECISION_BITS)) : Math.trunc(0.5 + v * (1 << PRECISION_BITS));
    }
    bounds.push(xmin, xmax);
  }
  return { ksize, bounds, kk };
}

function clip8(v: number) {
  const r = Math.floor(v / (1 << PRECISION_BITS));
  return r < 0 ? 0 : r > 255 ? 255 : r;
}

/** Resize an 8-bit grey image like PIL 13 (two passes with 8-bit rounding in between). */
export function resizePil(src: Uint8Array, sw: number, sh: number, dw: number, dh: number): Uint8Array {
  // Pillow 13 runs the vertical pass first when the height shrinks much more than the width
  const horizontalFirst = !(sh - dh > 0 && sh - dh > (sw - dw) * 2);
  if (!horizontalFirst && dw !== sw) {
    const T = (a: Uint8Array, w: number, h: number) => {
      const o = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[x * h + y] = a[y * w + x];
      return o;
    };
    return T(resizeHV(T(src, sw, sh), sh, sw, dh, dw), dh, dw);
  }
  return resizeHV(src, sw, sh, dw, dh);
}

function resizeHV(src: Uint8Array, sw: number, sh: number, dw: number, dh: number): Uint8Array {
  let cur = src, cw = sw;
  if (dw !== sw) {
    const { ksize, bounds, kk } = coeffs(sw, dw);
    const out = new Uint8Array(dw * sh);
    for (let y = 0; y < sh; y++)
      for (let xx = 0; xx < dw; xx++) {
        const xmin = bounds[xx * 2], xmax = bounds[xx * 2 + 1];
        let ss = 1 << (PRECISION_BITS - 1);
        for (let x = 0; x < xmax; x++) ss += cur[y * cw + x + xmin] * kk[xx * ksize + x];
        out[y * dw + xx] = clip8(ss);
      }
    cur = out; cw = dw;
  }
  if (dh !== sh) {
    const { ksize, bounds, kk } = coeffs(sh, dh);
    const out = new Uint8Array(cw * dh);
    for (let yy = 0; yy < dh; yy++) {
      const ymin = bounds[yy * 2], ymax = bounds[yy * 2 + 1];
      for (let x = 0; x < cw; x++) {
        let ss = 1 << (PRECISION_BITS - 1);
        for (let y = 0; y < ymax; y++) ss += cur[(y + ymin) * cw + x] * kk[yy * ksize + y];
        out[yy * cw + x] = clip8(ss);
      }
    }
    cur = out;
  }
  return cur;
}

/** Grey crop (row-major, width bw) -> 64x64 input values 0..1 for the CNN. */
export function eyeInput(grey: Uint8Array, bw: number, bh: number): Float32Array {
  const r = resizePil(grey, bw, bh, EYE_SIZE, EYE_SIZE);
  const out = new Float32Array(r.length);
  for (let i = 0; i < r.length; i++) out[i] = r[i] / 255;
  return out;
}
