"""Make test fixtures from the ORIGINAL Python code, so the TypeScript port is checked against it.

python make_fixtures.py <folder with all_in_one_demo.py, webcam_drowsiness.py, focus_model_v2.joblib, attention_v3_clean.csv> <out dir>
"""
import json, os, sys
from types import SimpleNamespace as NS
import numpy as np, pandas as pd, cv2, joblib
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
sys.path.insert(0, src)
import all_in_one_demo as demo           # noqa: E402
import webcam_drowsiness as wd           # noqa: E402
rng = np.random.default_rng(7)
dump = lambda name, obj: json.dump(obj, open(os.path.join(out, name), "w"), separators=(",", ":"))

# ---- focus forest: real CSV rows + random rows -> sklearn predict_proba ----
b = joblib.load(os.path.join(src, "focus_model_v2.joblib"))
feats, rf = b["features"], b["model"]
df = pd.read_csv(os.path.join(src, "attention_v3_clean.csv")).sample(600, random_state=1)
for g in b["gaze_levels"]:
    df[f"gaze_{g}"] = (df["gaze_direction"] == g).astype(float)
for p in b["pose_levels"]:
    df[f"pose_{p}"] = (df["head_pose"] == p).astype(float)
X = df[feats].astype(float).values
Xr = X[rng.integers(0, len(X), 400)].copy()
for j, f in enumerate(feats):          # jitter continuous inputs so rows are new
    if f in ("face_conf", "head_pitch", "head_yaw", "head_roll", "phone_conf"):
        Xr[:, j] = Xr[:, j] * rng.uniform(0.5, 1.5, len(Xr))
X = np.vstack([X, Xr])
P = rf.predict_proba(pd.DataFrame(X, columns=feats))[:, 1]
dump("forest.json", {"rows": X.tolist(), "p": P.tolist(), "threshold": b["threshold"]})

# ---- eye crop: boxes (crop_eye), grey (cv2), resize (PIL) ----
boxes = []
for _ in range(100):
    w, h = 640, 480
    cx, cy, s = rng.uniform(40, 600), rng.uniform(30, 450), rng.uniform(0.005, 0.06)
    lm = [NS(x=float(np.clip(cx / w + rng.normal(0, s), -0.05, 1.05)), y=float(np.clip(cy / h + rng.normal(0, s / 2), -0.05, 1.05))) for _ in range(478)]
    g, box = wd.crop_eye(np.zeros((h, w, 3), np.uint8), lm, wd.EYE_A_INDICES)
    boxes.append({"lm": {i: [lm[i].x, lm[i].y] for i in wd.EYE_A_INDICES}, "box": list(box) if box else None})
rgb = rng.integers(0, 256, (500, 3)).astype(np.uint8)
grey = cv2.cvtColor(rgb[None, :, ::-1].copy(), cv2.COLOR_BGR2GRAY)[0]   # crop_eye gets BGR frames
resize = []
for _ in range(25):
    w, h = int(rng.integers(6, 140)), int(rng.integers(5, 90))
    a = rng.integers(0, 256, (h, w)).astype(np.uint8)
    r = np.asarray(Image.fromarray(a).convert("L").resize((64, 64), Image.BILINEAR))
    resize.append({"w": w, "h": h, "src": a.ravel().tolist(), "out": r.ravel().tolist()})
dump("eye.json", {"boxes": boxes, "rgb": rgb.tolist(), "grey": grey.tolist(), "resize": resize})

# ---- PERCLOS ----
m, t, closed, seq = wd.TimeWeightedPerclos(60, 0.30, 20), 0.0, False, []
for _ in range(2500):
    t += float(rng.choice([0.033, 0.05, 0.1, 0.2, 0.3, 0.7], p=[0.4, 0.25, 0.2, 0.1, 0.04, 0.01]))
    if rng.random() < 0.05:
        closed = not closed
    r = m.update(closed, t)
    seq.append([t, closed, r["perclos"], r["observed_seconds"], r["ready"], r["drowsy"]])
dump("perclos.json", seq)

# ---- writing detector ----
wdt, t, seq = demo.WritingDetector(), 0.0, []
mode = "write"
for i in range(900):
    t += 0.066
    if i % 150 == 0:
        mode = ["write", "none", "open", "big", "write", "open"][i // 150]
    hands = []
    if mode != "none":
        base = np.array([300, 300]) + rng.normal(0, 3, 2)
        pts = base + rng.normal(0, 40, (21, 2))
        if mode in ("write", "big"):
            pts[4] = pts[8] + rng.normal(0, 4, 2)          # pen grip
            step = 2 if mode == "write" else 60
            pts[8] = np.array([320, 320]) + rng.normal(0, step, 2)
            pts[4] = pts[8] + rng.normal(0, 4, 2)
        hands = [pts.tolist()]
    seq.append([t, hands, bool(wdt.update([[tuple(p) for p in hh] for hh in hands], t))])
dump("writing.json", seq)

# ---- gaze, head pose, decision ----
gz = []
for _ in range(300):
    lm = [NS(x=float(rng.uniform(0.3, 0.7)), y=float(rng.uniform(0.3, 0.7))) for _ in range(478)]
    for o, i_, top, bot, iris in ((33, 133, 159, 145, 468), (263, 362, 386, 374, 473)):
        cx, cy = rng.uniform(0.35, 0.65), rng.uniform(0.35, 0.6)
        lm[o], lm[i_] = NS(x=cx - 0.03, y=cy), NS(x=cx + 0.03, y=cy)
        lm[top], lm[bot] = NS(x=cx, y=cy - 0.01), NS(x=cx, y=cy + 0.01)
        lm[iris] = NS(x=cx + rng.normal(0, 0.008), y=cy + rng.normal(0, 0.007))
    closed = bool(rng.random() < 0.1)
    gz.append({"lm": {i: [lm[i].x, lm[i].y] for i in (33, 133, 159, 145, 468, 263, 362, 386, 374, 473)}, "closed": closed, "gaze": demo.gaze_direction(lm, closed)})
poses = [[float(y), float(p), demo.head_pose(y, p)] for y, p in rng.uniform(-40, 40, (300, 2))]
dec = []
for _ in range(300):
    a = [bool(rng.random() < 0.5), str(rng.choice(["forward", "left", "right", "down", "none"])),
         str(rng.choice(["center", "top_left", "top_right", "bottom_left", "bottom_right", "none"])),
         bool(rng.random() < 0.2), bool(rng.random() < 0.2), bool(rng.random() < 0.3)]
    d, why = demo.study_room_decision(*a)
    dec.append([a, bool(d), why])
dump("rules.json", {"gaze": gz, "pose": poses, "decision": dec})
print("fixtures written to", out)
