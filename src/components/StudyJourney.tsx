"use client";
// «رحلة المذاكرة»: camera-verified focus hours fly the student between cities on a night map.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import { Plane, MapPin, Stamp as StampIcon, Clock } from "lucide-react";
import { Card, CardHeader, Stat, Button, Progress, DemoNote } from "@/components/ui";
import { cn } from "@/lib/utils";
import { MAP, DOTS } from "@/lib/worldDots";
import { getSessions, getServerSessions, subscribeSessions } from "@/lib/sessionHistory";
import {
  CITIES, cityById, legHours, legProgress, settle, startLeg, saveJourney, START,
  getJourney, getServerJourney, subscribeJourney, type City,
} from "@/lib/studyJourney";

gsap.registerPlugin(MotionPathPlugin, DrawSVGPlugin, useGSAP);

// where each name sits around its dot (x, y, anchor), so the close Middle East cities don't overlap
const LABEL: Record<string, [number, number, "start" | "middle" | "end"]> = {
  madinah: [-2, 24, "middle"], alula: [-9, -8, "end"], riyadh: [10, 15, "start"], dubai: [10, 4, "start"],
  cairo: [-10, 10, "end"], istanbul: [0, -12, "middle"], london: [0, -12, "middle"], kl: [0, 22, "middle"],
  tokyo: [0, -12, "middle"], newyork: [0, -12, "middle"],
};

const xy = (c: City) => [(c.lon - MAP.lon0) * MAP.px, (MAP.lat0 - c.lat) * MAP.px] as const;

/** A curved flight path from a to b, lifted towards the top of the map. */
function arc(a: City, b: City) {
  const [x1, y1] = xy(a), [x2, y2] = xy(b);
  const d = Math.hypot(x2 - x1, y2 - y1);
  const lift = Math.min(d * 0.32, 130);
  const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - lift;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

const DOT_PATH = (() => {
  const n = DOTS.split(",").map(Number);
  let d = "";
  for (let i = 0; i < n.length; i += 2) d += `M${n[i]} ${n[i + 1]}h0`;
  return d;
})();

const hours = (sec: number) => (sec / 3600).toFixed(1);

const NARROW = "(max-width: 640px)";
const isNarrow = () => window.matchMedia(NARROW).matches;
function subscribeNarrow(fn: () => void) {
  const mq = window.matchMedia(NARROW);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
}

/** The part of the map to show: all of it, or (on a phone) a window around the route. */
function viewBox(narrow: boolean, a: City, b: City | null) {
  if (!narrow) return `0 0 ${MAP.width} ${MAP.height}`;
  const pts = [a, b ?? a].map(xy);
  const minX = Math.min(...pts.map((p) => p[0])), maxX = Math.max(...pts.map((p) => p[0]));
  const w = Math.min(MAP.width, Math.max(360, maxX - minX + 140));
  const h = Math.min(MAP.height, w * 0.8);
  const x = Math.max(0, Math.min(MAP.width - w, (minX + maxX) / 2 - w / 2));
  const cy = (pts[0][1] + pts[1][1]) / 2 - 40;
  const y = Math.max(0, Math.min(MAP.height - h, cy - h / 2));
  return `${x.toFixed(0)} ${y.toFixed(0)} ${w.toFixed(0)} ${h.toFixed(0)}`;
}

export default function StudyJourney() {
  const sessions = useSyncExternalStore(subscribeSessions, getSessions, getServerSessions);
  const state = useSyncExternalStore(subscribeJourney, getJourney, getServerJourney);
  const realFocus = useMemo(() => sessions.reduce((a, s) => a + (s.cameraUsed ? s.focusSeconds : 0), 0), [sessions]);
  const total = realFocus + state.demoSeconds;
  const p = legProgress(state, total);
  const cur = cityById(state.current);
  const tgt = state.target ? cityById(state.target) : null;
  const [preview, setPreview] = useState<string | null>(null);
  const [landed, setLanded] = useState<string | null>(null);

  // land when the leg is complete (the store is outside React, so writing it here is safe),
  // and only then celebrate: reloading a page that already has stamps shows no banner
  useEffect(() => {
    const next = settle(state, total);
    if (next === state) return;
    saveJourney(next);
    const city = next.current;
    // not cancelled on re-run: saving the arrival re-runs this effect, and the celebration must still show
    window.setTimeout(() => setLanded(city), 0);
  }, [state, total]);

  // on a phone the map zooms in on the current route, so names stay readable
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrow, () => false);

  const root = useRef<HTMLDivElement>(null);
  const lastP = useRef(0);
  const route = tgt ? arc(cur, tgt) : null;

  // cities pop in once, when the page opens
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(".jr-city", { scale: 0, transformOrigin: "50% 50%", stagger: 0.05, duration: 0.5, ease: "back.out(2)" });
  }, { scope: root });

  // the lit trail and the plane fly from the last shown progress to the new one
  const lastRoute = useRef<string | null>(null);
  useGSAP(() => {
    if (!route) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const newRoute = route !== lastRoute.current;
    const from = newRoute ? 0 : Math.min(lastP.current, p);
    const to = Math.max(p, 0.001);
    const mp = (end: number) => ({ path: "#jr-route", align: "#jr-route", alignOrigin: [0.5, 0.5], autoRotate: true, start: 0, end });
    // the "shown" progress is saved only when the flight finishes, so React's double run in development cannot skip it
    const done = () => { lastP.current = p; lastRoute.current = route; };
    const tl = gsap.timeline({ defaults: { duration: reduce ? 0 : 1.8, ease: "power2.inOut" }, onComplete: done });
    if (newRoute && !reduce) tl.from("#jr-route", { opacity: 0, duration: 0.6 }, 0);
    tl.fromTo("#jr-trail", { drawSVG: `0% ${from * 100}%` }, { drawSVG: `0% ${to * 100}%` }, 0);
    tl.fromTo("#jr-plane", { motionPath: mp(from) }, { motionPath: mp(to) }, 0);
  }, { scope: root, dependencies: [route, p] });

  useGSAP(() => {
    if (!landed) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    gsap.fromTo(`[data-stamp="${landed}"]`, { scale: 1.8, rotate: -24, opacity: 0 }, { scale: 1, rotate: -6, opacity: 1, duration: 0.55, ease: "back.out(3)" });
    gsap.fromTo("#jr-arrive", { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power2.out" });
  }, { scope: root, dependencies: [landed] });

  const choose = (id: string) => { setLanded(null); saveJourney(startLeg(state, id, total)); };
  const addDemo = (h: number) => saveJourney({ ...state, demoSeconds: state.demoSeconds + h * 3600 });
  const reset = () => { setLanded(null); lastP.current = 0; saveJourney({ ...START }); };

  const need = tgt ? legHours(cur.id, tgt.id) : 0;
  const visited = new Set(state.stamps.map((s) => s.city));
  const prevCity = preview ? cityById(preview) : null;

  return (
    <div ref={root} className="space-y-5">
      {landed && (
        <div id="jr-arrive" role="status" className="flex items-center gap-3 rounded-card border border-earn/40 bg-earn-soft px-4 py-3 text-earn">
          <StampIcon className="size-5" />
          <p className="text-[15px] font-semibold">وصلت إلى {cityById(landed).name}! أُضيف ختم جديد إلى جواز مذاكرتك.</p>
        </div>
      )}

      {/* ---------------- the night map ---------------- */}
      <div className="relative overflow-hidden rounded-card border border-line shadow-float" style={{ background: "#0B1030" }}>
        <svg viewBox={viewBox(narrow, cur, tgt)} className="block h-auto w-full" role="img" direction="ltr"
             aria-label={tgt ? `رحلة من ${cur.name} إلى ${tgt.name}، قطعت ${Math.round(p * 100)}٪` : `أنت في ${cur.name}`}>
          <defs>
            <radialGradient id="jr-glow" cx="62%" cy="38%" r="60%">
              <stop offset="0" stopColor="#FFB547" stopOpacity="0.16" />
              <stop offset="1" stopColor="#FFB547" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="jr-trail-g" x1="0" x2="1">
              <stop offset="0" stopColor="#FFB547" />
              <stop offset="1" stopColor="#FFD38A" />
            </linearGradient>
          </defs>
          <rect width={MAP.width} height={MAP.height} fill="url(#jr-glow)" />
          <path d={DOT_PATH} stroke="#2E3770" strokeWidth={2.4} strokeLinecap="round" fill="none" />

          {prevCity && prevCity.id !== cur.id && (
            <path d={arc(cur, prevCity)} fill="none" stroke="#A99CFF" strokeWidth={2} strokeDasharray="4 7" className="jr-preview" />
          )}
          {route && (
            <>
              <path id="jr-route" d={route} fill="none" stroke="#A99CFF" strokeOpacity={0.85} strokeWidth={2.4} strokeDasharray="3 8" strokeLinecap="round" />
              <path id="jr-trail" d={route} fill="none" stroke="url(#jr-trail-g)" strokeWidth={3.5} strokeLinecap="round" />
            </>
          )}

          {CITIES.map((c) => {
            const [x, y] = xy(c);
            const here = c.id === cur.id, seen = visited.has(c.id), goal = c.id === tgt?.id;
            return (
              <g key={c.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                <g className="jr-city">
                  {here && <circle r={14} fill="none" stroke="#FFB547" strokeWidth={2} className="jr-ping" />}
                  <circle r={goal || here ? 6.5 : 4.5} fill={seen ? "#FFB547" : goal ? "#F2F3FA" : "#A99CFF"} stroke="#0B1030" strokeWidth={2} />
                </g>
                <text x={LABEL[c.id][0]} y={LABEL[c.id][1]} textAnchor={LABEL[c.id][2]} fontSize={13} fontWeight={here || goal ? 700 : 500}
                      fill={here || goal ? "#F2F3FA" : "#9AA0C8"} style={{ paintOrder: "stroke", stroke: "#0B1030", strokeWidth: 4 }}>
                  {c.name}
                </text>
              </g>
            );
          })}

          {route && (
            <g id="jr-plane">
              <path d="M14 0 L-4 -3.4 L-9 -13 L-12.5 -13 L-9.5 -2.6 L-15 -2.4 L-17 -7 L-19.5 -7 L-18 0 L-19.5 7 L-17 7 L-15 2.4 L-9.5 2.6 L-12.5 13 L-9 13 L-4 3.4 Z"
                    fill="#F2F3FA" stroke="#0B1030" strokeWidth={1.2} />
            </g>
          )}
        </svg>

        {/* status strip over the map */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 px-5 py-3 text-[13px]" style={{ color: "#C3C7E0" }}>
          {tgt ? (
            <>
              <span className="flex items-center gap-2 font-semibold" style={{ color: "#F2F3FA" }}>
                <Plane className="size-4" style={{ color: "#FFB547" }} /> {cur.name} ← {tgt.name}
              </span>
              <span className="num">{hours(Math.min(need * 3600, Math.max(0, total - state.legStartFocus)))} من {need} ساعة تركيز</span>
            </>
          ) : (
            <span className="flex items-center gap-2"><MapPin className="size-4" style={{ color: "#FFB547" }} /> أنت في {cur.name}. اختر وجهتك التالية.</span>
          )}
        </div>
      </div>

      {/* ---------------- numbers ---------------- */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="ساعات التركيز" value={<span className="num">{hours(total)}</span>} sub="تُحسب من غرفة الدراسة بالكاميرا فقط" icon={<Clock className="size-4" />} />
        <Stat label="المدن التي وصلتها" value={<span className="num">{state.stamps.length}</span>} sub={`من ${CITIES.length} مدن`} tone="earn" icon={<StampIcon className="size-4" />} />
        <Card className="p-5">
          <div className="text-[13px] text-muted">الرحلة الحالية</div>
          <div className="num mt-2 text-[26px] font-bold leading-none text-ink">{tgt ? `${Math.round(p * 100)}٪` : "—"}</div>
          <Progress className="mt-3" value={p * 100} tone="earn" />
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        {/* ---------------- destinations ---------------- */}
        <Card className="lg:col-span-2">
          <CardHeader title="اختر وجهتك" subtitle="كلما بعدت المدينة احتجت ساعات تركيز أكثر" icon={<Plane className="size-4" />} />
          <ul className="space-y-1.5 p-4">
            {CITIES.filter((c) => c.id !== cur.id).map((c) => {
              const h = legHours(cur.id, c.id), on = c.id === tgt?.id;
              return (
                <li key={c.id}>
                  <button
                    type="button" onClick={() => choose(c.id)} disabled={on}
                    onMouseEnter={() => setPreview(c.id)} onMouseLeave={() => setPreview(null)}
                    onFocus={() => setPreview(c.id)} onBlur={() => setPreview(null)}
                    className={cn("flex w-full items-center justify-between rounded-xl border px-3 py-2 text-start transition",
                      on ? "border-earn bg-earn-soft" : "border-line hover:border-primary hover:bg-primary-soft")}
                  >
                    <span>
                      <span className="block text-sm font-semibold text-ink">{c.name}</span>
                      <span className="block text-xs text-muted">{c.country}{visited.has(c.id) ? " · زرتها" : ""}</span>
                    </span>
                    <span className={cn("num text-sm font-semibold", on ? "text-earn" : "text-primary")}>{on ? "وجهتك" : `${h} س`}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>

        {/* ---------------- passport ---------------- */}
        <Card className="lg:col-span-3">
          <CardHeader title="جواز المذاكرة" subtitle="ختم لكل مدينة وصلتها بساعات تركيزك" icon={<StampIcon className="size-4" />} />
          <div className="grid grid-cols-3 gap-4 p-5 sm:grid-cols-5">
            {CITIES.map((c, i) => {
              const s = state.stamps.find((x) => x.city === c.id);
              return (
                <div key={c.id} data-stamp={c.id} className="flex justify-center" style={{ transform: `rotate(${s ? [-6, 5, -3, 7, -8][i % 5] : 0}deg)` }}>
                  <svg viewBox="0 0 100 100" className="size-20" role="img" aria-label={s ? `ختم ${c.name}` : `${c.name}: لم تصلها بعد`}>
                    <circle cx="50" cy="50" r="45" fill="none" stroke={s ? "var(--earn)" : "var(--line-strong)"} strokeWidth="3" strokeDasharray={s ? undefined : "5 6"} />
                    <circle cx="50" cy="50" r="37" fill="none" stroke={s ? "var(--earn)" : "var(--line)"} strokeWidth="1.5" />
                    <text x="50" y="50" textAnchor="middle" fontSize="15" fontWeight="700" fill={s ? "var(--earn)" : "var(--faint)"}>{c.name}</text>
                    <text x="50" y="68" textAnchor="middle" fontSize="10" fill={s ? "var(--earn)" : "var(--faint)"}>
                      {s ? (s.at ? new Date(s.at).toLocaleDateString("ar-SA-u-nu-latn", { day: "numeric", month: "short" }) : "البداية") : "—"}
                    </text>
                  </svg>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* ---------------- try mode ---------------- */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <DemoNote>جرّب الرحلة بساعات افتراضية، منفصلة عن ساعات التركيز الحقيقية</DemoNote>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => addDemo(1)}>+1 ساعة</Button>
          <Button size="sm" variant="secondary" onClick={() => addDemo(3)}>+3 ساعات</Button>
          <Button size="sm" variant="ghost" onClick={reset}>ابدأ من جديد</Button>
        </div>
      </Card>
    </div>
  );
}
