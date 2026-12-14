"use client";
// Smart study room (design and first version by Hussah; models by the MASLAK team).
// The camera is optional, all processing happens in the browser, and no video or image is ever uploaded.
// The camera pipeline is the same as all_in_one_demo.py: see src/lib/vision/pipeline.ts.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BellRing, Camera, CameraOff, Clock, Coffee, ShieldCheck } from "lucide-react";
import { Badge, Button, Card, Stat } from "@/components/ui";
import { summarize, type FocusEvent, type FocusEventType, type SessionSummary } from "@/lib/focusEvents";
import { FocusAlert, countsAsNotFocused } from "@/lib/focusAlert";
import {
  DEFAULT_SETTINGS, delayMs, getServerSettings, getSettings, playSound, stopSound, subscribeSettings,
  type AlertSound,
} from "@/lib/alertSounds";
import { addSession } from "@/lib/sessionHistory";
import AlertSettings from "@/components/AlertSettings";
import SessionHistory from "@/components/SessionHistory";
import type { FrameResult, StudyPipeline } from "@/lib/vision/pipeline";
import { LABELS, type EvalRow, type TrueLabel } from "@/lib/evalReport";
import EvalResult from "@/components/EvalResult";
import { AWAY_S, FocusWindow } from "@/lib/vision/focusRules";

const PHONE_HOLD_S = 1.5; // keep "phone" for a moment after the last sighting, so the label does not flicker

type LiveState = "focus" | "drowsy" | "away" | "phone" | "distracted" | "noFace" | "handsOnly";

const STATE_LABEL: Record<LiveState, string> = {
  focus: "تبدو مركّزًا",
  drowsy: "تبدو متعبًا (نعاس)",
  away: "ابتعدت عن الشاشة",
  phone: "تستخدم الجوال",
  distracted: "تبدو مشتّتًا",
  noFace: "وجهك غير ظاهر",
  handsOnly: "يداك ظاهرة فقط (لا نحسب هذا الوقت)",
};
const STATE_TONE: Record<LiveState, "evidence" | "warn" | "info" | "risk"> = {
  focus: "evidence", drowsy: "warn", away: "info", phone: "risk", distracted: "warn", noFace: "info", handsOnly: "info",
};
const REASON: Record<string, string> = {
  writing: "تكتب",
  "studying at desk": "تذاكر على المكتب",
  "phone in hand": "الجوال بيدك",
};
const COUNTED: FocusEventType[] = ["drowsy", "phone", "away", "distracted"];

function mmss(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export default function StudyRoom() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [running, setRunning] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);
  const [state, setState] = useState<LiveState>("focus");
  const [shown, setShown] = useState({
    elapsed: 0, focus: 0, phone: 0, drowsy: 0, away: 0, distracted: 0, unfocused: 0, breakLeft: 0,
    frame: null as FrameResult | null, fps: 0,
  });
  const alertCfg = useSyncExternalStore(subscribeSettings, getSettings, getServerSettings);
  const [sounds, setSounds] = useState<AlertSound[]>([]);
  const [alertOpen, setAlertOpen] = useState(false);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [saveNote, setSaveNote] = useState<string | null>(null);
  // evaluation mode (for the project team): the student marks what she is really doing; every frame is logged
  const [evalOn, setEvalOn] = useState(false);
  const [label, setLabel] = useState<TrueLabel>("focused");
  const labelRef = useRef<TrueLabel>("focused");
  const evalRows = useRef<EvalRow[]>([]);
  const [evalDone, setEvalDone] = useState<EvalRow[] | null>(null);
  const evalOnRef = useRef(false);

  // values updated every frame live in refs; the screen is refreshed twice a second
  const live = useRef({
    startedAt: 0, trackedMs: 0, focusMs: 0, events: [] as FocusEvent[], camera: false,
    frame: null as FrameResult | null, frames: 0,
  });
  const stopRef = useRef<() => void>(() => {});
  // alert state read inside the camera loop
  const alertRef = useRef(new FocusAlert(delayMs(DEFAULT_SETTINGS)));
  const cfgRef = useRef(alertCfg);
  const soundsRef = useRef(sounds);
  const nextSound = useRef(0);

  useEffect(() => {
    cfgRef.current = alertCfg;
    alertRef.current.delayMs = delayMs(alertCfg);
  }, [alertCfg]);
  useEffect(() => { soundsRef.current = sounds; }, [sounds]);
  useEffect(() => { evalOnRef.current = evalOn; }, [evalOn]);

  function fireAlert() {
    const list = soundsRef.current;
    let sound: AlertSound | null = null;
    if (list.length) {
      const i = cfgRef.current.order === "random"
        ? Math.floor(Math.random() * list.length)
        : nextSound.current++ % list.length;
      sound = list[i];
    }
    playSound(sound);
    setAlertOpen(true);
  }

  function backToStudy() {
    stopSound();
    alertRef.current.backToStudy();
    setAlertOpen(false);
  }

  function takeBreak() {
    stopSound();
    alertRef.current.takeBreak(performance.now());
    setAlertOpen(false);
  }

  async function start() {
    setError(null);
    setSummary(null);
    setSaveNote(null);
    setAlertOpen(false);
    setEvalDone(null);
    evalRows.current = [];
    alertRef.current = new FocusAlert(delayMs(cfgRef.current));
    setStarting(true);
    live.current = { startedAt: Date.now(), trackedMs: 0, focusMs: 0, events: [], camera: false, frame: null, frames: 0 };

    let stream: MediaStream | null = null;
    let pipe: StudyPipeline | null = null;
    if (cameraOn) {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 480 } } });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        const { StudyPipeline } = await import("@/lib/vision/pipeline");
        pipe = await StudyPipeline.load();
      } catch (e) {
        stream?.getTracks().forEach((t) => t.stop());
        stream = null;
        pipe = null;
        const denied = e instanceof DOMException && (e.name === "NotAllowedError" || e.name === "SecurityError");
        setError(denied
          ? "لم يُسمح بالكاميرا. الجلسة تعمل بدون كاميرا، ونحسب وقت الجلسة فقط."
          : "تعذّر تشغيل الكاميرا أو تحميل النماذج. الجلسة تعمل بدون كاميرا، ونحسب وقت الجلسة فقط.");
      }
    }
    live.current.camera = pipe !== null;
    setTracking(pipe !== null);
    setStarting(false);
    setRunning(true);

    let stopped = false;
    let lastMs = performance.now();
    let awaySince: number | null = null;
    let phoneUntil = -Infinity;
    const focusWin = new FocusWindow();
    let current: LiveState = "focus";

    const loop = async () => {
      while (!stopped && pipe) {
        await new Promise((r) => requestAnimationFrame(r));
        const v = videoRef.current;
        if (stopped || !v || v.readyState < 2) continue;
        let r: FrameResult;
        try {
          r = await pipe.step(v, performance.now() / 1000);
        } catch {
          continue;
        }
        if (stopped) break;
        const nowMs = performance.now(), now = nowMs / 1000, dt = nowMs - lastMs;
        lastMs = nowMs;
        live.current.frame = r;
        live.current.frames += 1;

        // same state rules as the Python demo
        let next: LiveState;
        let dis10 = false;
        const seen = r.facePresent || r.hands > 0;
        awaySince = seen ? null : (awaySince ?? now);
        if (!seen) {
          focusWin.clear();
          next = now - (awaySince ?? now) >= AWAY_S ? "away" : "noFace";
        } else if (!r.facePresent && !r.writing && !r.handObj) {
          focusWin.clear();
          next = "handsOnly";
        } else {
          const windowDistracted = focusWin.update(now, r.distracted);
          dis10 = windowDistracted;
          if (r.distracted && (r.handObj || r.phonePresent)) phoneUntil = now + PHONE_HOLD_S;
          if (r.perclos?.drowsy) next = "drowsy";
          else if (now < phoneUntil) next = "phone";
          else if (windowDistracted) next = "distracted";
          else next = "focus";
        }

        live.current.trackedMs += dt;
        if (next === "focus") live.current.focusMs += dt;
        // alert: follows the state shown on screen (distracted for 80% of 10 s, phone, drowsy or away),
        // so it never rings while the screen says focused; not counted while unsure
        const notFocused = countsAsNotFocused(next);
        let fired = false;
        if (cfgRef.current.enabled && notFocused !== null) {
          fired = alertRef.current.update(nowMs, notFocused);
          if (fired) fireAlert();
        }
        if (evalOnRef.current) {
          evalRows.current.push({
            t: Math.round(now * 1000) / 1000, true_label: labelRef.current, tracked: seen ? 1 : 0, face_present: r.facePresent ? 1 : 0,
            p_distracted: Math.round(r.pDistracted * 1e4) / 1e4, distracted: r.distracted ? 1 : 0, reason: r.reason,
            distracted_10s: dis10 ? 1 : 0, eyes_closed: r.eyesClosed ? 1 : 0,
            perclos: Math.round((r.perclos?.perclos ?? 0) * 1e4) / 1e4, perclos_ready: r.perclos?.ready ? 1 : 0,
            phone_present: r.phonePresent ? 1 : 0, hand_obj: r.handObj ? 1 : 0, writing: r.writing ? 1 : 0, alert: fired ? 1 : 0,
          });
        }
        if (next !== current) {
          if ((COUNTED as string[]).includes(next)) live.current.events.push({ type: next as FocusEventType, at: Date.now() });
          current = next;
          setState(next);
        }
      }
    };
    loop();

    let lastFrames = 0;
    const refresh = window.setInterval(() => {
      const l = live.current, ev = l.events;
      const n = (t: FocusEventType) => ev.filter((e) => e.type === t).length;
      setShown({
        elapsed: Date.now() - l.startedAt,
        focus: l.focusMs,
        phone: n("phone"), drowsy: n("drowsy"), away: n("away"), distracted: n("distracted"),
        unfocused: alertRef.current.unfocusedMs(performance.now()),
        breakLeft: Math.max(0, alertRef.current.breakUntil - performance.now()),
        frame: l.frame,
        fps: (l.frames - lastFrames) * 2,
      });
      lastFrames = l.frames;
    }, 500);

    stopRef.current = () => {
      stopped = true;
      window.clearInterval(refresh);
      stream?.getTracks().forEach((t) => t.stop()); // really turn the camera off
      if (videoRef.current) videoRef.current.srcObject = null;
      // let a frame that is still being analysed finish before closing the models
      setTimeout(() => pipe?.close(), 500);
      stopRef.current = () => {};
    };
  }

  async function stop() {
    stopRef.current();
    stopSound();
    setAlertOpen(false);
    setRunning(false);
    setTracking(false);
    setState("focus");
    const l = live.current;
    const s = summarize(l.startedAt, Date.now(), l.camera, l.trackedMs, l.focusMs, l.events);
    setSummary(s);
    if (evalOnRef.current && evalRows.current.length > 10) setEvalDone(evalRows.current);
    addSession(s); // kept in this browser (numbers only)
    try {
      // the server checks the summary; it only accepts these numbers, never video or images
      const r = await fetch("/api/study-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(s),
      });
      setSaveNote(r.ok ? null : "تعذّر التحقق من ملخص الجلسة، لكنه محفوظ في متصفحك.");
    } catch {
      setSaveNote("لا يوجد اتصال، لكن الملخص محفوظ في متصفحك.");
    }
  }

  useEffect(() => () => { stopRef.current(); stopSound(); }, []);

  // keys 1-4 and 0, as in the Python recorder (ignored while typing in a field)
  useEffect(() => {
    if (!running || !evalOn) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea")) return;
      const hit = LABELS.find((x) => x.key === e.key);
      if (hit) { labelRef.current = hit.label; setLabel(hit.label); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, evalOn]);

  return (
    <div className="grid gap-5">
      {/* privacy in one line; the details open on demand */}
      <details className="group rounded-card border border-line bg-surface px-4 py-3 shadow-soft">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-[14px] text-ink">
          <ShieldCheck className="size-[18px] text-evidence" />
          <span><b className="font-semibold">خصوصيتك أولًا:</b> الكاميرا اختيارية، وكل شيء يبقى على جهازك.</span>
          <span className="ms-auto text-[12px] text-primary group-open:hidden">التفاصيل</span>
        </summary>
        <ul className="mt-2 list-disc space-y-1 ps-10 text-[14px] text-muted">
          <li>الكاميرا تُطفأ فعليًا عند إنهاء الجلسة.</li>
          <li>لا يُرفع فيديو ولا صور، ويُحفظ ملخص الأرقام فقط في متصفحك.</li>
          <li>نتائج الغرفة لا تدخل في مؤشر الجاهزية ولا في ملفك، ولا تراها الشركات أو الجامعة.</li>
        </ul>
      </details>

      <Card className="p-5">
        <label className="flex items-center gap-3 text-[14px] text-ink">
          <input
            type="checkbox"
            className="size-4 accent-[var(--primary)]"
            checked={cameraOn}
            disabled={running || starting}
            onChange={(e) => setCameraOn(e.target.checked)}
          />
          تفعيل الكاميرا (اختياري، المعالجة على جهازك ولا يُحفظ فيديو)
        </label>
        {cameraOn && (
          <label className="mt-2 flex items-center gap-3 text-[13px] text-muted">
            <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={evalOn} disabled={running || starting}
              onChange={(e) => setEvalOn(e.target.checked)} />
            وضع التقييم (لفريق المشروع): أحدّد ما أفعله فعلًا، لنقيس دقة الغرفة
          </label>
        )}

        {error && <p role="alert" className="mt-3 rounded-xl bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>}

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <video
            ref={videoRef}
            muted
            playsInline
            aria-label="معاينة الكاميرا"
            className={tracking && running ? "w-48 rounded-xl border border-line" : "hidden"}
          />
          {running && (
            <div className="grid gap-2">
              {evalOn && tracking && (
                <div className="rounded-xl border border-primary/30 bg-primary-soft/40 p-2.5">
                  <div className="mb-1.5 text-[12px] font-medium text-primary-ink">ماذا تفعلين الآن فعلًا؟ (أو اضغطي الرقم)</div>
                  <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="التصنيف الحقيقي">
                    {LABELS.map((x) => (
                      <button key={x.key} type="button" role="radio" aria-checked={label === x.label} onClick={() => { labelRef.current = x.label; setLabel(x.label); }}
                        className={label === x.label ? "rounded-lg bg-primary px-2.5 py-1 text-[13px] font-semibold text-white dark:text-[#0a0e23]" : "rounded-lg border border-line bg-surface px-2.5 py-1 text-[13px] text-muted hover:text-ink"}>
                        <span className="num">{x.key}</span> {x.ar}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2 text-[13px] text-muted">
                <Clock className="size-4" /> <span className="num">{mmss(shown.elapsed)}</span>
                {tracking
                  ? <Badge tone="evidence"><Camera className="size-3" /> الكاميرا تعمل</Badge>
                  : <Badge><CameraOff className="size-3" /> بدون كاميرا</Badge>}
              </div>
              {tracking
                ? (
                  <div aria-live="polite" className="flex flex-wrap items-center gap-2">
                    <Badge tone={STATE_TONE[state]} className="px-3 py-1 text-[14px]">{STATE_LABEL[state]}</Badge>
                    {state === "focus" && shown.frame && REASON[shown.frame.reason] && (
                      <span className="text-[13px] text-muted">({REASON[shown.frame.reason]})</span>
                    )}
                  </div>
                )
                : <p className="text-[13px] text-muted">بدون كاميرا نحسب وقت الجلسة فقط، ولا نقدّر التركيز.</p>}
              {tracking && (
                <p className="text-[13px] text-muted">
                  وقت التركيز التقديري: <span className="num">{mmss(shown.focus)}</span> · الجوال: <span className="num">{shown.phone}</span> · النعاس: <span className="num">{shown.drowsy}</span> · التشتت: <span className="num">{shown.distracted}</span>
                </p>
              )}
              {tracking && shown.frame?.facePresent && !shown.frame.calibrated && (
                <p className="text-[13px] text-info">انظر للشاشة بشكل طبيعي لثوانٍ: نضبط وضعية رأسك (معايرة).</p>
              )}
              {tracking && shown.frame?.perclos && !shown.frame.perclos.ready && (
                <p className="text-[13px] text-muted">قياس النعاس يبدأ بعد <span className="num">20</span> ثانية من رؤية عينيك.</p>
              )}
              {tracking && shown.frame && (
                <details className="text-[12px] text-faint">
                  <summary className="cursor-pointer">تفاصيل النماذج (للتجربة)</summary>
                  <p className="num mt-1 leading-6" dir="ltr">
                    P(distracted) {shown.frame.pDistracted.toFixed(2)} · {shown.frame.reason} · gaze {shown.frame.gaze} · pose {shown.frame.pose}
                    <br />
                    eyes {shown.frame.pClosed === null ? "-" : `P(closed) ${shown.frame.pClosed.toFixed(2)}`} · PERCLOS {shown.frame.perclos ? `${(shown.frame.perclos.perclos * 100).toFixed(1)}%` : "-"}
                    {" "}· phone {shown.frame.phoneConf.toFixed(2)} · hand on phone {shown.frame.handObj ? "yes" : "no"} · writing {shown.frame.writing ? "yes" : "no"}
                    <br />
                    faces {shown.frame.faces} · hands {shown.frame.hands} · {shown.fps} fps
                  </p>
                </details>
              )}
              {tracking && alertCfg.enabled && shown.breakLeft > 0 && (
                <p className="flex items-center gap-1 text-[13px] text-info">
                  <Coffee className="size-4" /> استراحة: باقي <span className="num">{mmss(shown.breakLeft)}</span>، التنبيه متوقف
                </p>
              )}
              {tracking && alertCfg.enabled && shown.breakLeft === 0 && !alertOpen && shown.unfocused >= 5000 && (
                <p className="text-[13px] text-warn">
                  غير مركّز منذ <span className="num">{mmss(shown.unfocused)}</span> · التنبيه بعد <span className="num">{mmss(delayMs(alertCfg))}</span>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mt-5">
          <Button onClick={running ? stop : start} disabled={starting} variant={running ? "secondary" : "primary"}>
            {starting ? "جارٍ التشغيل…" : running ? "إنهاء الجلسة" : "ابدأ جلسة تركيز"}
          </Button>
        </div>
      </Card>

      {alertOpen && (
        <Card role="alertdialog" aria-labelledby="focus-alert-title" className="border-warn p-5">
          <h2 id="focus-alert-title" className="flex items-center gap-2 text-[15px] font-semibold text-ink">
            <BellRing className="size-[18px] text-warn" /> ما كنت مركّزًا لمدة <span className="num">{mmss(delayMs(alertCfg))}</span>
          </h2>
          <p className="mt-1 text-[13px] text-muted">تبغى ترجع للمذاكرة، ولا تاخذ استراحة قصيرة؟</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={backToStudy}>رجعت أذاكر</Button>
            <Button variant="secondary" onClick={takeBreak}><Coffee className="size-4" /> استراحة 5 دقائق</Button>
          </div>
        </Card>
      )}

      {summary && (
        <Card className="p-5">
          <h2 className="text-[15px] font-semibold text-ink">ملخص الجلسة</h2>
          <p className="mt-0.5 text-[13px] text-muted">
            {summary.cameraUsed ? "تقديرات من الكاميرا على جهازك." : "جلسة بدون كاميرا: الوقت فقط."}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="مدة الجلسة" value={mmss(summary.endedAt - summary.startedAt)} />
            {summary.cameraUsed && <Stat label="وقت التركيز التقديري" value={mmss(summary.focusSeconds * 1000)} tone="evidence" />}
            {summary.cameraUsed && <Stat label="مرات الجوال" value={summary.phoneCount} />}
            {summary.cameraUsed && <Stat label="مرات النعاس" value={summary.drowsyCount} />}
            {summary.cameraUsed && <Stat label="مرات التشتت" value={summary.distractedCount} />}
          </div>
          {saveNote && <p className="mt-3 text-[12px] text-faint">{saveNote}</p>}
        </Card>
      )}

      {evalDone && <EvalResult rows={evalDone} />}

      {/* the rest stays out of the way until it is needed */}
      <details className="group rounded-card border border-line bg-surface shadow-soft">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[15px] font-semibold text-ink">
          جلساتك السابقة <span className="text-[12px] font-normal text-primary group-open:hidden">عرض</span>
        </summary>
        <div className="px-1 pb-1"><SessionHistory /></div>
      </details>
      <details className="group rounded-card border border-line bg-surface shadow-soft">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 text-[15px] font-semibold text-ink">
          إعدادات التنبيه والأصوات <span className="text-[12px] font-normal text-primary group-open:hidden">تعديل</span>
        </summary>
        <div className="px-1 pb-1"><AlertSettings settings={alertCfg} sounds={sounds} onSounds={setSounds} /></div>
      </details>
    </div>
  );
}
