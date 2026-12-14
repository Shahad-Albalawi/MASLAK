# MASLK (مسلك): AI Smart Study Room

**An AI study companion that uses your laptop camera to notice when you lose focus, and gently brings you back, without any video ever leaving your device.**

🔗 **Live demo:** https://maslak-ai.vercel.app · **Study room:** https://maslak-ai.vercel.app/student/study-room

Samsung Innovation Campus, AI Capstone Project, Group 19.

---

## The problem

Students lose a lot of study time without noticing: a quick look at the phone turns into twenty minutes, attention drifts away from the screen, or tiredness sets in and reading stops being useful. Most focus apps are only timers, and they cannot tell whether you are actually studying.

## The solution

MASLK's study room watches for the signs of lost focus in real time and alerts the student with a sound they chose themselves. While a session runs, it estimates one of these states:

| State | What it means |
|---|---|
| 🟢 **Focused** | Looking at the screen or studying at the desk |
| 📱 **Phone** | A phone is in the student's hand |
| 👀 **Distracted** | Attention has been away from the study material for most of the last few seconds |
| 😴 **Drowsy** | The eyes stay closed too often (measured with PERCLOS) |
| 🚶 **Away** | No face or hands in view |

At the end of a session the student gets a summary (focused time, distractions and alerts) and can follow their progress across sessions.

## Privacy first

- **The camera is optional**, and it is really switched off when the session ends.
- **Every AI model runs inside the browser.** No video or image is uploaded to any server.
- Only numeric session summaries are saved, and only for the student who owns them.
- The interface presents its results as an *estimate*, not a judgement.

---

## How it works

```
Laptop camera
     │
     ▼
MediaPipe ──► face landmarks, eyes, gaze direction, head pose, hands
     │
     ├──► Eye-state CNN (ONNX) ──► PERCLOS over 30 s ──────────► Drowsy
     ├──► YOLO11n phone detector (ONNX, in a Web Worker) ──────► Phone
     └──► Random Forest focus model (22 features) ──┐
                                                    ▼
                                 Study-room rules (head pose, gaze,
                                 writing at the desk, time windows)
                                                    │
                                                    ▼
                                 Focus state ──► Alert sound + session summary
```

| Component | Model / technique | Details |
|---|---|---|
| Face, eyes, gaze, head pose, hands | **MediaPipe Tasks Vision** | Calibrates to each user's own "looking at the screen" position during the first frames |
| Drowsiness | **CNN eye-state classifier** + **PERCLOS** | 64×64 grayscale eye crops; eye threshold 0.50, 30 s window, drowsy above 0.20. The thresholds were chosen from our own webcam recordings |
| Phone use | **YOLO11n** object detector | Detects the phone and the head, runs twice per second in a Web Worker so the page stays smooth |
| Focus | **Random Forest** (scikit-learn) | 22 input features, decision threshold 0.42, combined with study-room rules so that looking down at notes is not counted as distraction |

### From Python to the browser

The models were trained in Python (PyTorch, Ultralytics YOLO and scikit-learn) and then exported to run on the client:

- The CNN and YOLO models were exported to **ONNX** and run with **ONNX Runtime Web**.
- The Random Forest was exported to **JSON** and is evaluated by a small TypeScript implementation.

To be sure the browser version behaves exactly like the original Python code, the test suite compares the two using fixtures generated from the Python pipeline:

- The Random Forest gives the same probabilities as scikit-learn (difference below 1e-7) and the same decision on 1,000 rows.
- The eye crop, grayscale conversion and 64×64 resize produce identical pixels to OpenCV and Pillow.
- The ONNX eye model matches PyTorch exactly, and the ONNX YOLO model matches the original weights on the same image.
- PERCLOS, gaze direction, head pose (OpenCV `solvePnP`) and the final study-room decision all give the same results.

---

## Features

- 🎥 **Smart study room** with real-time focus estimation
- 🔔 **Custom alerts:** the student picks their own sounds and the delay before an alert plays
- 📊 **Session history and summaries** (numbers only)
- 🧪 **Evaluation mode** for recording sessions and measuring the models' accuracy
- 🌍 **Study Travel:** a 3D globe that turns study time into a journey around the world
- 👤 **Accounts (optional):** signed-in students' data follows them to any device, protected by row-level security in Supabase

## Tech stack

| Area | Technologies |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS |
| AI in the browser | MediaPipe Tasks Vision, ONNX Runtime Web, Web Workers |
| Model training | Python, PyTorch, Ultralytics YOLO11, scikit-learn, OpenCV |
| 3D | Three.js |
| Backend and data | Supabase (Auth and Postgres with row-level security) |
| Deployment | Vercel |

---

## Run it locally

```bash
npm ci
npm run dev
```

Then open http://localhost:3000/student/study-room and allow camera access.

**Optional:** copy `.env.example` to `.env.local` and add Supabase keys to enable accounts. The study room works without them.

**Tests** (Node.js 22.18 or newer):

```bash
node --test src/lib/*.test.ts src/lib/vision/*.test.ts
```

## Project structure

| Part | Location |
|---|---|
| Camera pipeline (MediaPipe, eye model + PERCLOS, YOLO, Random Forest, study-room rules) | `src/lib/vision/` |
| Study-room page, alerts, session history, evaluation mode | `src/components/StudyRoom.tsx`, `src/lib/focusAlert.ts`, `src/lib/evalReport.ts` |
| Exported models used in the browser | `public/models/` |
| Accounts and database rules | `src/lib/cloud/`, `supabase/` |

## Related repositories

- **Model training and evaluation:** https://github.com/JoudAlkuraythi/maslak-focus-evaluation
- **Data cleaning and EDA:** https://github.com/heshay/capstone-data

## Team

Built by **Group 19** as the AI Capstone Project of the **Samsung Innovation Campus** program.
