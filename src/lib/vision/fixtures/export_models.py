import sys, os, json, numpy as np, torch, joblib
src, out = sys.argv[1], sys.argv[2]
sys.path.insert(0, src)
from predict_eye_state import EyeStateModel
m = EyeStateModel(os.path.join(src, "eye_state_model.pt"))
print("eye threshold", m.threshold)
torch.onnx.export(m.net, torch.zeros(1, 1, 64, 64), os.path.join(out, "eye_state.onnx"), input_names=["x"],
                  output_names=["logit"], dynamic_axes={"x": {0: "n"}, "logit": {0: "n"}}, opset_version=13, dynamo=False)

b = joblib.load(os.path.join(src, "focus_model_v2.joblib"))
rf = b["model"]
trees = []
for est in rf.estimators_:
    t = est.tree_
    v = t.value[:, 0, :]
    v = v[:, 1] / v.sum(1)
    thr = []
    for f, th in zip(t.feature, t.threshold):
        if f < 0:
            thr.append(0); continue
        t32 = np.float32(th)
        if float(t32) > th:
            t32 = np.nextafter(t32, np.float32(-np.inf))
        thr.append(float(np.format_float_positional(t32, unique=True)))
    trees.append({"f": t.feature.tolist(), "t": thr, "l": t.children_left.tolist(), "r": t.children_right.tolist(),
                  "v": [round(float(x), 6) for x in v]})
json.dump({"features": b["features"], "threshold": b["threshold"], "trees": trees},
          open(os.path.join(out, "focus_forest.json"), "w"), separators=(",", ":"))
print("forest json", os.path.getsize(os.path.join(out, "focus_forest.json")) // 1024, "KB")
print("eye onnx", os.path.getsize(os.path.join(out, "eye_state.onnx")) // 1024, "KB")
