// Runs the YOLO phone model off the main thread, so the camera loop (and PERCLOS timing) never waits for it.
import { loadOrt } from "./ort";
import { decodePhones, letterbox, YOLO_SIZE } from "./yolo";

const ready = (async () => {
  const ort = await loadOrt();
  const session = await ort.InferenceSession.create("/models/phone_yolo11n.onnx", { executionProviders: ["wasm"] });
  return { ort, session };
})();
const canvas = new OffscreenCanvas(YOLO_SIZE, YOLO_SIZE);
const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
const input = new Float32Array(3 * YOLO_SIZE * YOLO_SIZE);

self.onmessage = async (e: MessageEvent<{ id: number; frame: ImageBitmap }>) => {
  const { id, frame } = e.data;
  try {
    const { ort, session } = await ready;
    // same letterbox as ultralytics: fit in 640, centre, grey 114, RGB / 255
    const lb = letterbox(frame.width, frame.height);
    ctx.fillStyle = "rgb(114,114,114)";
    ctx.fillRect(0, 0, YOLO_SIZE, YOLO_SIZE);
    ctx.drawImage(frame, lb.padX, lb.padY, lb.nw, lb.nh);
    frame.close();
    const px = ctx.getImageData(0, 0, YOLO_SIZE, YOLO_SIZE).data, n = YOLO_SIZE * YOLO_SIZE;
    for (let i = 0; i < n; i++) {
      input[i] = px[i * 4] / 255;
      input[n + i] = px[i * 4 + 1] / 255;
      input[2 * n + i] = px[i * 4 + 2] / 255;
    }
    const out = await session.run({ [session.inputNames[0]]: new ort.Tensor("float32", input, [1, 3, YOLO_SIZE, YOLO_SIZE]) });
    const res = decodePhones(out[session.outputNames[0]].data as Float32Array, lb);
    self.postMessage({ id, ok: true, ...res });
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err) });
  }
};
