"use client";
// «ذاكر مع أحد»: a two-person study room. One student creates a room and shares the code, the other joins.
// They share a Pomodoro timer, see each other's status and local time, and send short cheers.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { DataConnection, Peer } from "peerjs";
import { Copy, Users, LogOut, Play, Pause, Send, ShieldCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import { getTravel, getServerTravel, subscribeTravel } from "@/lib/studyTravel";
import {
  NEW_TIMER, CHEERS, MAX_CHEER, advance, cleanCode, fromWire, isCode, newCode, newer, parse, pause, peerId, remaining, setLength, start,
  type Msg, type Status, type Timer,
} from "@/lib/studyTogether";

type Stage = "setup" | "waiting" | "connecting" | "together" | "ended";
type Mate = { name: string; country: string | null; tz: string };
type Line = { id: number; from: "me" | "them"; text: string };

const STATUS: Record<Status, { label: string; cls: string }> = {
  studying: { label: "يذاكر الآن", cls: "bg-[#3DD9A4]/15 text-[#3DD9A4]" },
  break: { label: "في استراحة", cls: "bg-[#FFB547]/15 text-[#FFB547]" },
  away: { label: "ابتعد قليلًا", cls: "bg-[#FB7185]/15 text-[#FB7185]" },
  idle: { label: "جاهز", cls: "bg-white/10 text-[#C9D2FF]" },
};
const mmss = (ms: number) => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
const NAME_KEY = "maslak-study-name";

export default function StudyTogether({ initialCode }: { initialCode?: string }) {
  const travel = useSyncExternalStore(subscribeTravel, getTravel, getServerTravel);
  const [name, setName] = useState(() => { try { return localStorage.getItem(NAME_KEY) ?? ""; } catch { return ""; } });
  const [shareCountry, setShareCountry] = useState(true);
  const [codeIn, setCodeIn] = useState(cleanCode(initialCode ?? ""));
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<Stage>("setup");
  const [error, setError] = useState<string | null>(null);
  const [mate, setMate] = useState<Mate | null>(null);
  const [mateStatus, setMateStatus] = useState<Status>("idle");
  const [timer, setTimerState] = useState<Timer>(NEW_TIMER);
  const [now, setNow] = useState(() => Date.now());
  const [visible, setVisible] = useState(true);
  const [feed, setFeed] = useState<Line[]>([]);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const peer = useRef<Peer | null>(null);
  const conn = useRef<DataConnection | null>(null);
  const host = useRef(false);
  const timerRef = useRef(timer);
  const lineId = useRef(0);
  const country = shareCountry ? travel.home?.country ?? null : null;

  const send = (m: Msg) => { if (conn.current?.open) conn.current.send(m); };
  const setTimer = (t: Timer, broadcast: boolean) => {
    timerRef.current = t;
    setTimerState(t);
    if (broadcast) send({ t: "timer", timer: t, now: Date.now() });
  };
  const say = (from: Line["from"], text: string) => setFeed((f) => [...f.slice(-5), { id: ++lineId.current, from, text }]);

  // ---- my status, from the shared timer and whether this tab is in front
  const myStatus: Status = timer.phase === "break" ? "break" : timer.phase === "focus" && timer.endsAt !== null ? (visible ? "studying" : "away") : "idle";
  useEffect(() => { send({ t: "status", status: myStatus }); }, [myStatus]);

  // ---- clock: one tick drives the countdown; the room owner moves the phases on
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      const cur = timerRef.current;
      if (host.current && cur.endsAt !== null && remaining(cur, t) === 0) setTimer(advance(cur, t), true);
    }, 500);
    const vis = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", vis); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { conn.current?.close(); peer.current?.destroy(); }, []);

  function wire(c: DataConnection) {
    c.on("open", () => {
      conn.current = c;
      setStage("together");
      setError(null);
      c.send({ t: "hello", name: name.trim() || "زميل", country, tz: Intl.DateTimeFormat().resolvedOptions().timeZone } satisfies Msg);
      c.send({ t: "timer", timer: timerRef.current, now: Date.now() } satisfies Msg);
    });
    c.on("data", (raw) => {
      const m = parse(raw);
      if (!m) return;
      if (m.t === "hello") { setMate({ name: m.name || "زميل", country: m.country, tz: m.tz }); say("them", `انضم ${m.name || "زميلك"} إلى الغرفة`); }
      else if (m.t === "status") setMateStatus(m.status);
      else if (m.t === "cheer") say("them", m.text);
      else if (m.t === "timer") {
        const t = fromWire(m.timer, m.now, Date.now());
        if (newer(timerRef.current, t) === t && t !== timerRef.current) setTimer(t, false);
      }
    });
    c.on("close", () => { conn.current = null; setStage("ended"); });
    c.on("error", () => setError("انقطع الاتصال بزميلك."));
  }

  function remember() { try { localStorage.setItem(NAME_KEY, name.trim()); } catch {} }

  async function create(attempt = 0) {
    remember(); setError(null);
    const c = newCode();
    const { Peer } = await import("peerjs");
    const p = new Peer(peerId(c));
    host.current = true;
    p.on("open", () => { peer.current = p; setCode(c); setStage("waiting"); });
    p.on("connection", (dc) => { if (conn.current) { dc.close(); return; } wire(dc); });
    p.on("error", (e) => {
      if (e.type === "unavailable-id" && attempt < 3) { p.destroy(); void create(attempt + 1); return; }
      setError("تعذّر إنشاء الغرفة الآن. تحقّق من الاتصال وحاول مجددًا."); setStage("setup");
    });
  }

  async function join() {
    const c = cleanCode(codeIn);
    if (!isCode(c)) { setError("الرمز من 6 أحرف وأرقام، مثل K7MP2Q."); return; }
    remember(); setError(null); setStage("connecting");
    const { Peer } = await import("peerjs");
    const p = new Peer();
    host.current = false;
    peer.current = p;
    p.on("open", () => wire(p.connect(peerId(c), { reliable: true })));
    p.on("error", (e) => {
      setError(e.type === "peer-unavailable" ? "لا توجد غرفة بهذا الرمز، أو أن صاحبها خرج." : "تعذّر الاتصال. بعض الشبكات تمنع الاتصال المباشر؛ جرّب شبكة أخرى.");
      setStage("setup"); p.destroy(); peer.current = null;
    });
    setCode(c);
  }

  function leave() {
    conn.current?.close(); peer.current?.destroy();
    conn.current = null; peer.current = null;
    setStage("setup"); setMate(null); setFeed([]); setTimer(NEW_TIMER, false);
  }

  function cheer(text: string) {
    const t = text.trim().slice(0, MAX_CHEER);
    if (!t) return;
    send({ t: "cheer", text: t }); say("me", t); setDraft("");
  }

  const link = typeof window !== "undefined" && code ? `${window.location.origin}/student/study-world/together?room=${code}` : "";
  const left = remaining(timer, now);
  const total = (timer.phase === "break" ? timer.breakMin : timer.focusMin) * 60_000;
  const frac = timer.phase === "idle" ? 0 : 1 - left / total;
  const mateTime = useMemo(() => {
    if (!mate?.tz) return null;
    try { return new Intl.DateTimeFormat("ar-SA-u-nu-latn", { hour: "numeric", minute: "2-digit", timeZone: mate.tz }).format(now); } catch { return null; }
  }, [mate, now]);

  // ---------------------------------------------------------------- setup
  if (stage === "setup" || stage === "connecting") {
    return (
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-card border border-line bg-surface p-6 shadow-card">
          <h2 className="font-display text-[20px] font-bold text-ink">ابدأ غرفة مذاكرة</h2>
          <p className="mt-1 text-[14px] text-muted">أنشئ غرفة، وأرسل الرمز لزميلك في أي مكان في العالم.</p>
          <label className="mt-5 block text-[13px] font-medium text-ink" htmlFor="st-name">اسمك كما يراه زميلك</label>
          <input id="st-name" value={name} onChange={(e) => setName(e.target.value.slice(0, 24))} placeholder="مثل: سارة"
            className="mt-1.5 h-11 w-full rounded-xl border border-line bg-surface-2 px-3 text-[15px] text-ink focus:border-primary focus:outline-none" />
          <label className="mt-3 flex items-center gap-2 text-[13px] text-muted">
            <input type="checkbox" checked={shareCountry} onChange={(e) => setShareCountry(e.target.checked)} />
            أظهر دولتي فقط{travel.home?.country ? ` (${travel.home.country})` : ""}، لا موقعي الدقيق
          </label>
          <Button className="mt-5 w-full" onClick={() => void create()} disabled={stage === "connecting"}><Users className="size-4" /> أنشئ غرفة</Button>
        </div>
        <div className="rounded-card border border-line bg-surface p-6 shadow-card">
          <h2 className="font-display text-[20px] font-bold text-ink">انضم إلى زميلك</h2>
          <p className="mt-1 text-[14px] text-muted">اكتب الرمز الذي أرسله لك.</p>
          <label className="mt-5 block text-[13px] font-medium text-ink" htmlFor="st-code">رمز الغرفة</label>
          <input id="st-code" dir="ltr" value={codeIn} onChange={(e) => setCodeIn(cleanCode(e.target.value))} placeholder="K7MP2Q"
            className="num mt-1.5 h-11 w-full rounded-xl border border-line bg-surface-2 px-3 text-center text-[20px] tracking-[0.4em] text-ink focus:border-primary focus:outline-none" />
          <Button variant="secondary" className="mt-5 w-full" onClick={() => void join()} disabled={stage === "connecting"}>
            {stage === "connecting" ? <><Loader2 className="size-4 animate-spin" /> جارٍ الاتصال…</> : "انضم"}
          </Button>
        </div>
        {error && <p className="text-[14px] text-risk lg:col-span-2" role="alert">{error}</p>}
        <p className="flex items-start gap-2 text-[13px] text-muted lg:col-span-2">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-evidence" />
          لا فيديو ولا موقع دقيق. يصل إلى زميلك اسمك، ودولتك إن سمحت، وحالتك والمؤقت والرسائل فقط، مباشرة بين جهازيكما.
        </p>
      </div>
    );
  }

  // ---------------------------------------------------------------- the room
  return (
    <section className="atlas-night relative overflow-hidden rounded-[24px] p-5 shadow-float md:p-8">
      <div className="atlas-contours pointer-events-none absolute inset-0 opacity-70" />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[13px] text-[#A6ACCD]">الغرفة <span dir="ltr" className="num font-semibold tracking-[0.3em] text-white">{code}</span></span>
          <button type="button" onClick={leave} className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[13px] text-[#C9D2FF] hover:bg-white/10"><LogOut className="size-4" /> اخرج</button>
        </div>

        {/* the two of you, joined by a glowing line */}
        <div className="relative mx-auto mt-4 grid max-w-3xl grid-cols-[1fr_auto_1fr] items-center gap-2">
          <Person name={name.trim() || "أنت"} country={country} status={myStatus} you />
          <svg viewBox="0 0 220 60" className="h-14 w-40 md:w-56" aria-hidden="true">
            <path d="M4 40 Q110 -12 216 40" fill="none" stroke="#FFB547" strokeOpacity="0.25" strokeWidth="3" />
            <path d="M4 40 Q110 -12 216 40" fill="none" stroke="#FFB547" strokeWidth="3" strokeLinecap="round" className={stage === "together" ? "hub-link" : ""} strokeDasharray={stage === "together" ? undefined : "2 10"} />
          </svg>
          {stage === "together" && mate ? (
            <Person name={mate.name} country={mate.country} status={mateStatus} time={mateTime} />
          ) : stage === "ended" ? (
            <div className="text-center text-[14px] text-[#FB7185]">خرج زميلك من الغرفة</div>
          ) : (
            <div className="text-center">
              <p className="text-[14px] text-[#C9D2FF]">بانتظار زميلك…</p>
              <button type="button" className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-[13px] text-white hover:bg-white/15"
                onClick={() => { void navigator.clipboard?.writeText(link).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1800); }); }}>
                <Copy className="size-3.5" /> {copied ? "نُسخ الرابط" : "انسخ رابط الدعوة"}
              </button>
            </div>
          )}
        </div>

        {/* shared timer */}
        <div className="mx-auto mt-6 grid max-w-3xl items-center gap-6 md:grid-cols-[auto_1fr]">
          <div className="relative mx-auto size-48">
            <svg viewBox="0 0 120 120" className="size-48 -rotate-90" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth="8" />
              <circle cx="60" cy="60" r="52" fill="none" stroke={timer.phase === "break" ? "#3DD9A4" : "#FFB547"} strokeWidth="8" strokeLinecap="round"
                pathLength={100} strokeDasharray={`${Math.max(0.01, frac * 100)} 100`} className="transition-[stroke-dasharray] duration-500" />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <div className="text-[12px] text-[#A6ACCD]">{timer.phase === "break" ? "استراحة" : timer.phase === "focus" ? "تركيز" : "جاهز"}</div>
                <div className="num font-display text-[38px] font-bold text-white" aria-live="polite">{mmss(left)}</div>
                <div className="num text-[12px] text-[#A6ACCD]">جولات معًا: {timer.rounds}</div>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {timer.endsAt === null ? (
                <Button variant="earn" onClick={() => setTimer(start(timerRef.current, Date.now()), true)} disabled={stage !== "together"}><Play className="size-4" /> ابدأ معًا</Button>
              ) : (
                <Button variant="secondary" onClick={() => setTimer(pause(timerRef.current, Date.now()), true)}><Pause className="size-4" /> إيقاف مؤقت</Button>
              )}
              {[25, 50].map((m) => (
                <button key={m} type="button" disabled={timer.endsAt !== null}
                  onClick={() => setTimer(setLength(timerRef.current, m), true)}
                  className={cn("rounded-xl border px-3 py-2 text-[13px] transition disabled:opacity-40", timer.focusMin === m ? "border-[#FFB547] text-[#FFB547]" : "border-white/15 text-[#C9D2FF] hover:bg-white/10")}>
                  <span className="num">{m}</span> دقيقة
                </button>
              ))}
            </div>
            <p className="text-[12px] text-[#A6ACCD]">المؤقت مشترك: أي واحد منكما يبدأه أو يوقفه، ويتغيّر عند الاثنين.</p>

            {/* cheers */}
            <div className="flex flex-wrap gap-1.5">
              {CHEERS.map((c) => (
                <button key={c} type="button" onClick={() => cheer(c)} disabled={stage !== "together"}
                  className="rounded-full border border-white/15 px-3 py-1 text-[12px] text-[#E6E8F5] hover:border-[#FFB547]/60 disabled:opacity-40">{c}</button>
              ))}
            </div>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); cheer(draft); }}>
              <input value={draft} onChange={(e) => setDraft(e.target.value.slice(0, MAX_CHEER))} placeholder="رسالة تشجيع قصيرة" disabled={stage !== "together"}
                className="h-10 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-3 text-[14px] text-white placeholder:text-[#7D83AB] focus:border-[#FFB547] focus:outline-none" aria-label="رسالة تشجيع" />
              <button type="submit" disabled={stage !== "together" || !draft.trim()} className="grid size-10 place-items-center rounded-xl bg-[#FFB547] text-[#0B1030] disabled:opacity-40" aria-label="أرسل">
                <Send className="size-4" />
              </button>
            </form>
            <ul className="space-y-1" aria-live="polite">
              {feed.map((l) => (
                <li key={l.id} className={cn("rise w-fit max-w-full rounded-2xl px-3 py-1.5 text-[13px]", l.from === "me" ? "bg-[#FFB547]/15 text-[#FFE2AA]" : "mr-auto bg-white/10 text-white")}>{l.text}</li>
              ))}
            </ul>
          </div>
        </div>
        {error && <p className="mt-3 text-center text-[13px] text-[#FB7185]" role="alert">{error}</p>}
      </div>
    </section>
  );
}

function Person({ name, country, status, time, you }: { name: string; country: string | null; status: Status; time?: string | null; you?: boolean }) {
  const st = STATUS[status];
  return (
    <div className="text-center">
      <div className={cn("mx-auto grid size-16 place-items-center rounded-full font-display text-[24px] font-bold", you ? "bg-[#FFB547] text-[#0B1030]" : "bg-[#8FA2FF] text-[#0B1030]", status === "studying" && "shadow-[0_0_0_6px_rgb(61_217_164/0.18)]")}>
        {name.trim().charAt(0) || "؟"}
      </div>
      <div className="mt-2 text-[15px] font-semibold text-white">{name}{you && <span className="text-[12px] font-normal text-[#A6ACCD]"> (أنت)</span>}</div>
      <div className="text-[12px] text-[#A6ACCD]">{country ?? " "}{time ? ` · الساعة عنده ${time}` : ""}</div>
      <span className={cn("mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[12px] font-medium", st.cls)}>{st.label}</span>
    </div>
  );
}
