// The study-room camera pipeline in the browser: the same models and rules as all_in_one_demo.py.
//   face mesh (eyes, gaze, head pose) + face detector (faces, face_conf) + hands   -> MediaPipe
//   eye-state CNN + PERCLOS (drowsiness)                                            -> onnxruntime-web
//   YOLO phone/head (in a worker, twice a second)                                   -> onnxruntime-web
//   focus model (random forest, 22 inputs) + study-room rules                        -> plain TypeScript
// Video frames never leave the device.
import type { FaceDetector, FaceLandmarker, HandLandmarker } from "@mediapipe/tasks-vision";
import { loadOrt } from "./ort";
import { Forest, type ForestJson } from "./forest";
import { EYE_A, EYE_B, EYE_SIZE, eyeBox, eyeInput, greyFromRGBA } from "./eyeCrop";
import { headAngles, PNP_IDX } from "./headPose";
import { TimeWeightedPerclos, type PerclosState } from "./perclos";
import {
  buildRow, CALIB_FRAMES, gazeDirection, handOnPhone, headPose, PHONE_MIN_CONF, studyRoomDecision, WritingDetector,
  type Gaze, type Pose,
} from "./focusRules";
import type { PhoneResult } from "./yolo";

const MP_VERSION = "1.2.3"; // keep equal to the npm package version
const MP_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/wasm`;
const MODELS = "https://storage.googleapis.com/mediapipe-models";
// 0.75 was chosen on MRL; on our webcam crops it missed many closed eyes, so we use the webcam value
// (WEBCAM_EYE_THRESHOLD in webcam_drowsiness.py, results_threshold_calibration.md).
const EYE_THRESHOLD = 0.5;
const PHONE_EVERY_S = 0.5;

export type FrameResult = {
  facePresent: boolean;
  faces: number;
  faceConf: number;
  hands: number;
  writing: boolean;
  handObj: boolean;
  phoneConf: number;
  phonePresent: boolean;
  eyesClosed: boolean | null; // null when the eyes could not be cropped
  pClosed: number | null;
  perclos: PerclosState | null;
  calibrated: boolean;
  gaze: Gaze;
  pose: Pose;
  pDistracted: number;
  distracted: boolean;
  reason: string;
};

export class StudyPipeline {
  private perclos = new TimeWeightedPerclos();
  private writing = new WritingDetector();
  private calib: [number, number, number][] = [];
  private base: [number, number, number] | null = null;
  private phone: PhoneResult = { conf: 0, boxes: [] };
  private lastPhone = -Infinity;
  private phoneBusy = false;
  private nextId = 0;
  private canvas = document.createElement("canvas");
  private ctx = this.canvas.getContext("2d", { willReadFrequently: true })!;
  private lastTs = 0;

  private constructor(
    private mesh: FaceLandmarker,
    private detector: FaceDetector,
    private handsTask: HandLandmarker,
    private eye: { run: (x: Float32Array) => Promise<number[]>; close: () => void },
    private forest: Forest,
    private worker: Worker,
  ) {
    this.worker.onmessage = (e: MessageEvent<{ ok: boolean } & PhoneResult>) => {
      this.phoneBusy = false;
      if (e.data.ok) this.phone = { conf: e.data.conf, boxes: e.data.boxes };
    };
  }

  static async load(): Promise<StudyPipeline> {
    const { FaceLandmarker, FaceDetector, HandLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const files = await FilesetResolver.forVisionTasks(MP_WASM);
    const [mesh, detector, hands, ort, forestJson] = await Promise.all([
      FaceLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: `${MODELS}/face_landmarker/face_landmarker/float16/1/face_landmarker.task` },
        runningMode: "VIDEO", numFaces: 2, minFaceDetectionConfidence: 0.5, minTrackingConfidence: 0.5,
      }),
      FaceDetector.createFromOptions(files, {
        baseOptions: { modelAssetPath: `${MODELS}/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite` },
        runningMode: "VIDEO", minDetectionConfidence: 0.5,
      }),
      HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: `${MODELS}/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task` },
        runningMode: "VIDEO", numHands: 4, minHandDetectionConfidence: 0.5, minTrackingConfidence: 0.5,
      }),
      loadOrt(),
      fetch("/models/focus_forest.json").then((r) => {
        if (!r.ok) throw new Error("focus model not found");
        return r.json() as Promise<ForestJson>;
      }),
    ]);
    const eyeSession = await ort.InferenceSession.create("/models/eye_state.onnx", { executionProviders: ["wasm"] });
    const eye = {
      run: async (x: Float32Array) => {
        const n = x.length / (EYE_SIZE * EYE_SIZE);
        const out = await eyeSession.run({ x: new ort.Tensor("float32", x, [n, 1, EYE_SIZE, EYE_SIZE]) });
        return [...(out.logit.data as Float32Array)].map((l) => 1 / (1 + Math.exp(-l)));
      },
      close: () => { eyeSession.release().catch(() => {}); },
    };
    const worker = new Worker(new URL("./phone.worker.ts", import.meta.url), { type: "module" });
    return new StudyPipeline(mesh, detector, hands, eye, new Forest(forestJson), worker);
  }

  close() {
    this.worker.terminate();
    this.mesh.close();
    this.detector.close();
    this.handsTask.close();
    this.eye.close();
  }

  /** Analyse the current video frame. `now` in seconds (performance.now() / 1000). */
  async step(video: HTMLVideoElement, now: number): Promise<FrameResult> {
    const w = video.videoWidth, h = video.videoHeight;
    let ts = performance.now();
    if (ts <= this.lastTs) ts = this.lastTs + 1; // MediaPipe needs increasing timestamps
    this.lastTs = ts;

    // phone (YOLO in the worker, twice a second; the latest answer is used meanwhile)
    if (!this.phoneBusy && now - this.lastPhone >= PHONE_EVERY_S) {
      this.lastPhone = now;
      this.phoneBusy = true;
      createImageBitmap(video)
        .then((frame) => this.worker.postMessage({ id: this.nextId++, frame }, [frame]))
        .catch(() => { this.phoneBusy = false; });
    }
    const phonePresent = this.phone.conf >= PHONE_MIN_CONF;

    const mres = this.mesh.detectForVideo(video, ts);
    const dres = this.detector.detectForVideo(video, ts);
    const hres = this.handsTask.detectForVideo(video, ts);
    const faces = dres.detections.length;
    const faceConf = faces ? 100 * Math.max(...dres.detections.map((d) => d.categories[0]?.score ?? 0)) : 0;
    const handPts = hres.landmarks.map((hand) => hand.map((p) => [p.x * w, p.y * h] as [number, number]));
    const writing = this.writing.update(handPts, now);
    const handObj = handOnPhone(this.phone.boxes, handPts);

    let facePresent = false, eyesClosed: boolean | null = null, pClosed: number | null = null;
    let perclos: PerclosState | null = null;
    let yaw = 0, pitch = 0, roll = 0, gaze: Gaze = "none", pose: Pose = "none";
    const lm = mres.faceLandmarks[0];
    if (lm) {
      facePresent = true;
      const ba = eyeBox(lm, EYE_A, w, h), bb = eyeBox(lm, EYE_B, w, h);
      let closed = false;
      if (ba && bb) {
        if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
        this.ctx.drawImage(video, 0, 0, w, h);
        const x = new Float32Array(2 * EYE_SIZE * EYE_SIZE);
        [ba, bb].forEach((b, k) => {
          const bw = b.x1 - b.x0, bh = b.y1 - b.y0;
          const grey = greyFromRGBA(this.ctx.getImageData(b.x0, b.y0, bw, bh).data, bw * bh);
          x.set(eyeInput(grey, bw, bh), k * EYE_SIZE * EYE_SIZE);
        });
        const [pa, pb] = await this.eye.run(x);
        pClosed = (pa + pb) / 2;
        closed = pClosed >= EYE_THRESHOLD;
        eyesClosed = closed;
        perclos = this.perclos.update(closed, now);
      }
      const pts = PNP_IDX.map((i) => [lm[i].x * w, lm[i].y * h] as [number, number]);
      [yaw, pitch, roll] = headAngles(pts, w, h);
      // the generic 3D face leaves a fixed offset per person and camera: measure from this person's own pose
      if (!this.base) {
        this.calib.push([yaw, pitch, roll]);
        if (this.calib.length >= CALIB_FRAMES) {
          const med = (k: number) => {
            const s = this.calib.map((c) => c[k]).sort((a, b) => a - b), m = s.length >> 1;
            return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
          };
          this.base = [med(0), med(1), med(2)];
        }
      }
      if (this.base) { yaw -= this.base[0]; pitch -= this.base[1]; roll -= this.base[2]; }
      else yaw = pitch = roll = 0;
      gaze = gazeDirection(lm, closed);
      pose = headPose(yaw, pitch);
    } else {
      this.perclos.reset();
    }

    const row = buildRow(this.forest.features, {
      facePresent, faces, faceConf, yaw, pitch, roll, hands: handPts.length, handObj,
      phoneConf: this.phone.conf, gaze, pose,
    });
    const pDistracted = this.forest.predict(row);
    const d = studyRoomDecision(pDistracted >= this.forest.threshold, pose, gaze, writing, handObj, phonePresent);
    return {
      facePresent, faces, faceConf, hands: handPts.length, writing, handObj, phoneConf: this.phone.conf, phonePresent,
      eyesClosed, pClosed, perclos, calibrated: this.base !== null, gaze, pose, pDistracted,
      distracted: d.distracted, reason: d.reason,
    };
  }
}
