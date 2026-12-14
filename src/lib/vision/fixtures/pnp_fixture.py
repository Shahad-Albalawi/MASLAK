# Generated faces: project the 3D model with random head poses + 1 px noise, then cv2 angles (the demo's function).
import json, sys, numpy as np, cv2
PNP = np.array([[0.0, 0.0, 0.0], [0.0, -63.6, -12.5], [-43.3, 32.7, -26.0], [43.3, 32.7, -26.0], [-28.9, -28.9, -24.1], [28.9, -28.9, -24.1]])
w, h = 640, 480
cam = np.array([[w, 0, w / 2], [0, w, h / 2], [0, 0, 1]], float)
rng = np.random.default_rng(0); cases = []
def angles(pts):
    ok, rvec, _ = cv2.solvePnP(PNP, pts, cam, np.zeros(4), flags=cv2.SOLVEPNP_ITERATIVE)
    R, _ = cv2.Rodrigues(rvec); sy = np.hypot(R[0, 0], R[1, 0])
    pitch = np.degrees(np.arctan2(R[2, 1], R[2, 2])); yaw = np.degrees(np.arctan2(-R[2, 0], sy)); roll = np.degrees(np.arctan2(R[1, 0], R[0, 0]))
    pitch = (pitch + 180) % 360 - 180
    if pitch > 90: pitch -= 180
    elif pitch < -90: pitch += 180
    return [float(yaw), float(-pitch), float(roll)]
def euler(R):
    sy = np.hypot(R[0, 0], R[1, 0])
    pitch = np.degrees(np.arctan2(R[2, 1], R[2, 2])); yaw = np.degrees(np.arctan2(-R[2, 0], sy)); roll = np.degrees(np.arctan2(R[1, 0], R[0, 0]))
    pitch = (pitch + 180) % 360 - 180
    if pitch > 90: pitch -= 180
    elif pitch < -90: pitch += 180
    return [float(yaw), float(-pitch), float(roll)]
while len(cases) < 200:
    e = np.radians(rng.uniform([-35, -30, -15], [35, 30, 15]))   # yaw, pitch, roll
    R = cv2.Rodrigues(np.array([np.pi, 0, 0]))[0] @ cv2.Rodrigues(np.array([e[1], 0, 0]))[0] @ cv2.Rodrigues(np.array([0, e[0], 0]))[0] @ cv2.Rodrigues(np.array([0, 0, e[2]]))[0]
    t = np.array([rng.uniform(-80, 80), rng.uniform(-60, 60), rng.uniform(450, 900)])
    pts, _ = cv2.projectPoints(PNP, cv2.Rodrigues(R)[0], t, cam, np.zeros(4))
    pts = pts.reshape(-1, 2) + rng.normal(0, 1.0, (6, 2))
    ok, rv, tv = cv2.solvePnP(PNP, pts, cam, np.zeros(4), flags=cv2.SOLVEPNP_ITERATIVE)
    rp, _ = cv2.projectPoints(PNP, rv, tv, cam, np.zeros(4))
    cases.append({"pts": pts.tolist(), "cv": angles(pts), "true_rvec": cv2.Rodrigues(R)[0].ravel().tolist(), "true_t": t.tolist(), "cv_err": float(np.sqrt(((rp.reshape(-1, 2) - pts) ** 2).sum(1).mean())), "truth": euler(R)})
json.dump({"w": w, "h": h, "cases": cases}, open(sys.argv[1], "w"))
print("cases", len(cases))
