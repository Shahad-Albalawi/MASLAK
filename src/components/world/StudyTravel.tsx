"use client";
// «سفر المذاكرة»: verified focus time from the study room moves the student across a 3D Earth.
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { Plane, Car, Clock, Route, Flag, MapPinned, History, X, ArrowLeftRight } from "lucide-react";
import { Card, CardHeader, Button, DemoNote } from "@/components/ui";
import { getSessions, getServerSessions, subscribeSessions } from "@/lib/sessionHistory";
import {
  begin, badges, estimate, progress, settleTravel, saveTravel, getTravel, getServerTravel, subscribeTravel,
  type Place, type Trip,
} from "@/lib/studyTravel";
import PlaceSearch from "./PlaceSearch";
import type { GlobeStage } from "./TravelGlobe";

const TravelGlobe = dynamic(() => import("./TravelGlobe"), { ssr: false });

const fmtH = (h: number) => {
  const m = Math.round(h * 60);
  return m < 60 ? `${m} د` : `${Math.floor(m / 60)} س${m % 60 ? ` ${m % 60} د` : ""}`;
};
const fmtKm = (km: number) => `${Math.round(km).toLocaleString("en-US")} كم`;

export default function StudyTravel() {
  const sessions = useSyncExternalStore(subscribeSessions, getSessions, getServerSessions);
  const s = useSyncExternalStore(subscribeTravel, getTravel, getServerTravel);
  const verified = useMemo(() => sessions.reduce((a, x) => a + (x.cameraUsed ? x.focusSeconds : 0), 0), [sessions]);
  const total = verified + s.demoSeconds;
  const p = progress(s, total);

  const [draftFrom, setDraftFrom] = useState<Place | null>(null);
  const [draftTo, setDraftTo] = useState<Place | null>(null);
  const [landed, setLanded] = useState<Trip | null>(null);
  const from = s.journey?.from ?? landed?.from ?? draftFrom ?? s.home;
  const to = s.journey?.to ?? landed?.to ?? draftTo;
  const stage: GlobeStage = landed ? "arrived" : s.journey ? "journey" : from || to ? "picking" : "idle";
  const est = from && to ? estimate(from, to) : null;

  // arrive when the leg is complete; celebrate only arrivals that happen now
  useEffect(() => {
    const next = settleTravel(s, total);
    if (next === s) return;
    saveTravel(next);
    const trip = next.history[0];
    // not cancelled on re-run: saving the arrival re-runs this effect, and the celebration must still show
    window.setTimeout(() => setLanded(trip), 0);
  }, [s, total]);

  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.from(".tv-panel", { x: 40, opacity: 0, duration: 0.8, ease: "power3.out", delay: 0.4 });
  }, { scope: root });
  useGSAP(() => {
    if (!landed || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tl = gsap.timeline({ delay: 1.6 });
    tl.fromTo(".tv-arrive", { y: 30, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" })
      .fromTo(".tv-badge", { scale: 0.3, rotate: -30, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.8, ease: "back.out(2.2)" }, "-=0.3");
  }, { scope: root, dependencies: [landed] });

  const start = () => { if (from && to) { saveTravel(begin(s, from, to, total)); setDraftTo(null); } };
  const cancel = () => { saveTravel({ ...s, journey: null }); setDraftFrom(null); setDraftTo(null); };
  const next = () => { setLanded(null); setDraftFrom(null); setDraftTo(null); };
  const addDemo = (h: number) => saveTravel({ ...s, demoSeconds: s.demoSeconds + h * 3600 });

  const j = s.journey;
  const doneKm = j ? j.est.km * p : 0;
  const leftH = j ? j.est.hours * (1 - p) : 0;
  const myBadges = badges(s);

  return (
    <div ref={root} className="space-y-5">
      {/* ---------------- the globe stage ---------------- */}
      <section className="relative isolate h-[min(78vh,760px)] min-h-[560px] overflow-hidden rounded-card border border-line shadow-float" style={{ background: "#05081C" }}>
        <TravelGlobe from={from ?? null} to={to ?? null} p={p} stage={stage} />

        {/* planner / journey panel */}
        <div className="tv-panel absolute inset-x-3 top-3 z-10 max-h-[calc(100%-1.5rem)] overflow-y-auto rounded-2xl border border-white/10 p-4 shadow-2xl backdrop-blur-md sm:inset-x-auto sm:start-4 sm:top-4 sm:w-[340px]"
             style={{ background: "rgba(14,19,56,0.72)" }}>
          {landed ? (
            <p className="text-[13px] text-[#A9AFD6]">وصلت. اختر رحلتك التالية من بطاقة الوصول.</p>
          ) : j ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-[#A9AFD6]">رحلتك الحالية</span>
                <button type="button" onClick={cancel} className="flex items-center gap-1 text-[12px] text-[#A9AFD6] hover:text-[#F2F3FA]"><X className="size-3.5" /> إلغاء</button>
              </div>
              <div className="flex items-center gap-2 text-[16px] font-bold text-[#F2F3FA]">
                {j.from.name} <ArrowLeftRight className="size-4 text-[#FFB547]" /> {j.to.name}
              </div>
              <div>
                <div className="mb-1.5 flex items-end justify-between">
                  <span className="num text-[34px] font-bold leading-none text-[#FFB547]">{Math.round(p * 100)}٪</span>
                  <span className="text-[12px] text-[#A9AFD6]">{j.est.mode === "flight" ? "بالطائرة" : "بالسيارة"}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-l from-[#FFD58C] to-[#FFB547] transition-[width] duration-1000" style={{ width: `${p * 100}%` }} />
                </div>
              </div>
              <dl className="grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-xl bg-white/5 p-2.5"><dt className="text-[#A9AFD6]">المسافة المقطوعة</dt><dd className="num mt-0.5 text-[14px] font-semibold text-[#F2F3FA]">{fmtKm(doneKm)}</dd></div>
                <div className="rounded-xl bg-white/5 p-2.5"><dt className="text-[#A9AFD6]">من أصل</dt><dd className="num mt-0.5 text-[14px] font-semibold text-[#F2F3FA]">{fmtKm(j.est.km)}</dd></div>
                <div className="rounded-xl bg-white/5 p-2.5"><dt className="text-[#A9AFD6]">مذاكرة متبقية</dt><dd className="num mt-0.5 text-[14px] font-semibold text-[#F2F3FA]">{fmtH(leftH)}</dd></div>
                <div className="rounded-xl bg-white/5 p-2.5"><dt className="text-[#A9AFD6]">مدة الرحلة</dt><dd className="num mt-0.5 text-[14px] font-semibold text-[#F2F3FA]">{fmtH(j.est.hours)}</dd></div>
              </dl>
              <Button href="/student/study-room" variant="earn" className="w-full">ذاكر الآن لتتقدّم</Button>
              <p className="text-[11px] leading-5 text-[#8E93B5]">تتقدّم الرحلة بوقت التركيز الذي تقيسه الكاميرا في غرفة الدراسة فقط.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <h2 className="text-[17px] font-bold text-[#F2F3FA]">إلى أين تسافر؟</h2>
                <p className="mt-0.5 text-[12px] text-[#A9AFD6]">كل ساعة تركيز حقيقية تقرّبك من وجهتك.</p>
              </div>
              <PlaceSearch label="من" value={from ?? null} onPick={setDraftFrom} withLocate />
              <PlaceSearch label="إلى" value={draftTo} onPick={setDraftTo} />
              {est && (
                <div className="rounded-xl border border-[#FFB547]/30 bg-[#FFB547]/10 p-3">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[#FFD58C]">
                    {est.mode === "flight" ? <Plane className="size-4" /> : <Car className="size-4" />}
                    {est.mode === "flight" ? "رحلة بالطائرة" : "رحلة بالسيارة"}
                  </div>
                  <dl className="mt-2 grid grid-cols-2 gap-2 text-[12px]">
                    <div><dt className="flex items-center gap-1 text-[#A9AFD6]"><Route className="size-3.5" /> المسافة</dt><dd className="num text-[15px] font-semibold text-[#F2F3FA]">{fmtKm(est.km)}</dd></div>
                    <div><dt className="flex items-center gap-1 text-[#A9AFD6]"><Clock className="size-3.5" /> تحتاج مذاكرة</dt><dd className="num text-[15px] font-semibold text-[#F2F3FA]">{fmtH(est.hours)}</dd></div>
                  </dl>
                  <p className="mt-2 text-[11px] leading-5 text-[#A9AFD6]">
                    {est.mode === "flight" ? "تقدير بالطائرة: 800 كم/س + 45 دقيقة للإقلاع والهبوط." : "تقدير بالسيارة: 80 كم/س."} المسافة غير الوقت.
                  </p>
                </div>
              )}
              <Button variant="earn" className="w-full" disabled={!est || est.km < 1} onClick={start}>
                <Plane className="size-4" /> ابدأ الرحلة
              </Button>
            </div>
          )}
        </div>

        {/* arrival */}
        {landed && (
          <div className="tv-arrive absolute inset-x-3 bottom-3 z-10 mx-auto max-w-md rounded-2xl border border-[#FFB547]/40 p-5 text-center shadow-2xl backdrop-blur-md sm:bottom-6"
               style={{ background: "rgba(14,19,56,0.82)" }} role="status">
            <div className="tv-badge mx-auto grid size-20 place-items-center rounded-full border-[3px] border-[#FFB547] text-[22px] font-black tracking-wider text-[#FFB547] shadow-[0_0_40px_rgba(255,181,71,0.45)]">
              {landed.to.countryCode || "✓"}
            </div>
            <p className="mt-3 text-[20px] font-bold text-[#F2F3FA]">وصلت إلى {landed.to.name}!</p>
            <p className="mt-1 text-[13px] text-[#A9AFD6]">
              <span className="num">{fmtKm(landed.km)}</span> و<span className="num">{fmtH(landed.hours)}</span> من المذاكرة المركّزة. أُضيف وسام {landed.to.country || "المدينة"}.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <Button variant="earn" href={`/student/study-world/country/${landed.to.countryCode}`}>استكشف {landed.to.country || landed.to.name}</Button>
              <Button variant="secondary" onClick={next}>اختر رحلتك التالية</Button>
            </div>
          </div>
        )}
      </section>

      {/* ---------------- numbers, badges, history ---------------- */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-5"><div className="flex items-center justify-between text-[13px] text-muted">وقت التركيز الموثّق <Clock className="size-4 text-faint" /></div><div className="num mt-2 text-[26px] font-bold leading-none text-ink">{fmtH(total / 3600)}</div><div className="mt-2 text-xs text-muted">من غرفة الدراسة بالكاميرا</div></Card>
        <Card className="p-5"><div className="flex items-center justify-between text-[13px] text-muted">رحلات مكتملة <Flag className="size-4 text-faint" /></div><div className="num mt-2 text-[26px] font-bold leading-none text-earn">{s.history.length}</div><div className="mt-2 text-xs text-muted"><span className="num">{fmtKm(s.history.reduce((a, t) => a + t.km, 0))}</span> إجمالًا</div></Card>
        <Card className="p-5"><div className="flex items-center justify-between text-[13px] text-muted">أنت الآن في <MapPinned className="size-4 text-faint" /></div><div className="mt-2 text-[22px] font-bold leading-none text-ink">{s.home?.name ?? "—"}</div><div className="mt-2 text-xs text-muted">{s.home?.country ?? "اختر نقطة البداية"}</div></Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="أوسمة الدول" subtitle="اضغط وسامًا لتستكشف الدولة" icon={<Flag className="size-4" />} action={<Link href="/student/study-world/passport" className="text-[13px] font-medium text-primary hover:underline">افتح جوازك</Link>} />
          <div className="flex flex-wrap gap-3 p-5">
            {myBadges.length === 0 && <p className="text-[13px] text-muted">لا أوسمة بعد. أكمل رحلتك الأولى.</p>}
            {myBadges.map((b) => (
              <Link key={b.code} href={`/student/study-world/country/${b.code}`} className="group flex flex-col items-center gap-1" title={`استكشف ${b.country}`}>
                <div className="grid size-14 place-items-center rounded-full border-2 border-earn text-[15px] font-black text-earn transition group-hover:scale-105 group-hover:bg-earn-soft">{b.code}</div>
                <span className="max-w-16 truncate text-[11px] text-muted">{b.country}</span>
              </Link>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="سجل الرحلات" subtitle="الأحدث أولًا" icon={<History className="size-4" />} />
          <ul className="divide-y divide-line px-5 pb-4">
            {s.history.length === 0 && <li className="py-3 text-[13px] text-muted">لم تكمل أي رحلة بعد.</li>}
            {s.history.slice(0, 8).map((t, i) => (
              <li key={i} className="flex items-center justify-between py-2.5 text-[13px]">
                <span className="text-ink">{t.from.name} ← {t.to.name}</span>
                <span className="num text-muted">{fmtKm(t.km)} · {fmtH(t.hours)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <DemoNote>جرّب الرحلة بساعات افتراضية، منفصلة عن وقت التركيز الموثّق · <Link href="/student/study-journey" className="underline">النسخة الخفيفة</Link></DemoNote>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={() => addDemo(0.5)}>+30 دقيقة</Button>
          <Button size="sm" variant="secondary" onClick={() => addDemo(2)}>+2 ساعة</Button>
        </div>
      </Card>
    </div>
  );
}
