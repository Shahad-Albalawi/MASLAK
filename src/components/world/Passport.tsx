"use client";
// «جواز المذاكرة»: a passport-and-scrapbook of the student's trips. One trip per page, with a boarding pass,
// an arrival stamp, the study behind it and the souvenirs found there. Pages turn like paper.
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ChevronLeft, ChevronRight, Plane, Car, Gift } from "lucide-react";
import { getSessions, getServerSessions, subscribeSessions } from "@/lib/sessionHistory";
import { getTravel, getServerTravel, subscribeTravel, badges, unlockedCount, type Trip } from "@/lib/studyTravel";
import { worldFor } from "@/lib/countryWorlds";

const fmtH = (h: number) => { const m = Math.round(h * 60); return m < 60 ? `${m} د` : `${Math.floor(m / 60)} س${m % 60 ? ` ${m % 60} د` : ""}`; };
const fmtKm = (km: number) => `${Math.round(km).toLocaleString("en-US")} كم`;
const fmtDate = (t: number) => new Date(t).toLocaleDateString("ar-SA-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });

export default function Passport() {
  const sessions = useSyncExternalStore(subscribeSessions, getSessions, getServerSessions);
  const s = useSyncExternalStore(subscribeTravel, getTravel, getServerTravel);
  const camera = useMemo(() => sessions.filter((x) => x.cameraUsed), [sessions]);
  const total = camera.reduce((a, x) => a + x.focusSeconds, 0) + s.demoSeconds;
  const trips = useMemo(() => [...s.history].reverse(), [s.history]); // oldest first, like a real passport
  const placesFound = badges(s).reduce((a, b) => a + unlockedCount(s, b.code, total, worldFor(b.code, b.country, "").places.length), 0);
  const pages = 1 + trips.length;
  const [page, setPage] = useState(0);
  const sheet = useRef<HTMLDivElement>(null);

  // turning a page: the sheet swings about the spine (right edge in Arabic), the next one swings in
  function turn(dir: 1 | -1) {
    const next = Math.min(pages - 1, Math.max(0, page + dir));
    if (next === page) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !sheet.current) { setPage(next); return; }
    gsap.timeline()
      .to(sheet.current, { rotateY: dir === 1 ? -88 : 88, duration: 0.32, ease: "power2.in", transformOrigin: dir === 1 ? "right center" : "left center" })
      .add(() => setPage(next))
      .fromTo(sheet.current, { rotateY: dir === 1 ? 88 : -88, transformOrigin: dir === 1 ? "left center" : "right center" },
        { rotateY: 0, duration: 0.42, ease: "power3.out" });
  }

  const trip: Trip | undefined = page > 0 ? trips[page - 1] : undefined;
  const sessionsOn = (t: Trip) => camera.filter((x) => x.endedAt >= (t.startedAt ?? 0) && x.endedAt <= t.arrivedAt).length;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="[perspective:1800px]" onKeyDown={(e) => { if (e.key === "ArrowLeft") turn(1); if (e.key === "ArrowRight") turn(-1); }} tabIndex={0} aria-label="جواز المذاكرة، استخدم الأسهم لتقليب الصفحات">
        <div ref={sheet} className="relative min-h-[520px] overflow-hidden rounded-[22px] border border-[#D9CDB4] shadow-float [transform-style:preserve-3d]"
          style={{ background: "linear-gradient(90deg, #F2EBDD 0%, #FBF7EE 6%, #FBF7EE 94%, #EFE6D4 100%)" }}>
          {/* passport guilloche: fine wavy lines like security paper */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.18]" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 600 520">
            {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M0 ${40 + i * 34} C 150 ${10 + i * 34}, 300 ${70 + i * 34}, 600 ${30 + i * 34}`} fill="none" stroke="#B5865A" strokeWidth="0.8" />)}
          </svg>

          {page === 0 ? (
            <div className="relative p-7 text-[#2A2418] md:p-10">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold tracking-wide text-[#8A6A3E]">جواز المذاكرة · مسلك</span>
                <span className="num text-[12px] text-[#8A6A3E]">No. {String(trips.length).padStart(4, "0")}</span>
              </div>
              <h2 className="mt-6 font-display text-[30px] font-bold md:text-[38px]">رحلتك حول العالم</h2>
              <p className="mt-1 text-[14px] text-[#6B5A3E]">كل صفحة رحلة قطعتها بساعات مذاكرتك.</p>
              <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3">
                {[
                  ["دول زرتها", String(badges(s).length)],
                  ["أماكن اكتشفتها", String(placesFound)],
                  ["ساعات تركيز", fmtH(total / 3600)],
                  ["جلسات مذاكرة", String(camera.length)],
                  ["مسافة قطعتها", fmtKm(s.history.reduce((a, t) => a + t.km, 0))],
                  ["وجهتك الحالية", s.journey?.to.name ?? s.home?.name ?? "—"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-[#E2D5BB] bg-white/60 p-3">
                    <dt className="text-[12px] text-[#8A6A3E]">{k}</dt>
                    <dd className="num mt-1 font-display text-[20px] font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
              {trips.length === 0 && <p className="mt-8 text-[14px] text-[#6B5A3E]">لا رحلات بعد. <Link href="/student/study-world/travel" className="font-semibold text-[#B5650D] underline">ابدأ رحلتك الأولى</Link>.</p>}
            </div>
          ) : trip && (
            <TripPage trip={trip} n={page} sessions={sessionsOn(trip)} found={unlockedCount(s, trip.to.countryCode, total, worldFor(trip.to.countryCode, trip.to.country, trip.to.name).places.length)} />
          )}
        </div>
      </div>

      {/* page controls (right = back, left = forward, like an Arabic book) */}
      <div className="mt-5 flex items-center justify-between">
        <button type="button" onClick={() => turn(-1)} disabled={page === 0} className="flex items-center gap-1 rounded-xl px-3 py-2 text-[14px] text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-40">
          <ChevronRight className="size-4" /> السابقة
        </button>
        <span className="num text-[13px] text-muted">{page + 1} / {pages}</span>
        <button type="button" onClick={() => turn(1)} disabled={page === pages - 1} className="flex items-center gap-1 rounded-xl px-3 py-2 text-[14px] text-muted hover:bg-surface-2 hover:text-ink disabled:opacity-40">
          التالية <ChevronLeft className="size-4" />
        </button>
      </div>
    </div>
  );
}

function TripPage({ trip, n, sessions, found }: { trip: Trip; n: number; sessions: number; found: number }) {
  const world = worldFor(trip.to.countryCode, trip.to.country, trip.to.name);
  const souvenirs = world.places.slice(0, found);
  return (
    <div className="relative grid gap-6 p-6 text-[#2A2418] md:grid-cols-[1.4fr_1fr] md:p-9">
      <div>
        {/* boarding pass */}
        <div className="overflow-hidden rounded-2xl border border-[#E2D5BB] bg-white shadow-[0_10px_30px_-18px_rgb(42_36_24/0.6)]">
          <div className="flex items-center justify-between bg-[#0B1030] px-4 py-2 text-[12px] text-[#FFD58C]">
            <span>بطاقة صعود · رحلة {n}</span>
            {trip.mode === "flight" ? <Plane className="size-4" /> : <Car className="size-4" />}
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-4">
            <div><div className="text-[11px] text-[#8A6A3E]">من</div><div className="font-display text-[20px] font-bold">{trip.from.name}</div></div>
            <div className="route-dots h-1 flex-1 text-[#C9A26B]" />
            <div className="text-left"><div className="text-[11px] text-[#8A6A3E]">إلى</div><div className="font-display text-[20px] font-bold">{trip.to.name}</div></div>
          </div>
          <dl className="grid grid-cols-3 border-t border-dashed border-[#E2D5BB] px-4 py-3 text-[12px]">
            <div><dt className="text-[#8A6A3E]">المسافة</dt><dd className="num font-semibold">{fmtKm(trip.km)}</dd></div>
            <div><dt className="text-[#8A6A3E]">المذاكرة</dt><dd className="num font-semibold">{fmtH(trip.hours)}</dd></div>
            <div><dt className="text-[#8A6A3E]">الجلسات</dt><dd className="num font-semibold">{sessions}</dd></div>
          </dl>
        </div>
        <p className="mt-4 text-[13px] text-[#6B5A3E]">وصلت في {fmtDate(trip.arrivedAt)}</p>

        <h3 className="mt-5 flex items-center gap-2 text-[14px] font-semibold"><Gift className="size-4 text-[#B5650D]" /> ما جمعته في {world.name}</h3>
        <ul className="mt-2 space-y-1.5 text-[13px]">
          {souvenirs.length === 0 && <li className="text-[#8A6A3E]">لم تكتشف أماكن بعد. ذاكر هناك لتجمع تذكاراتها.</li>}
          {souvenirs.map((p) => <li key={p.id} className="flex justify-between gap-2"><span>{p.souvenir}</span><span className="text-[#8A6A3E]">{p.name}</span></li>)}
        </ul>
        <Link href={`/student/study-world/country/${trip.to.countryCode}`} className="mt-4 inline-block text-[13px] font-semibold text-[#B5650D] underline">استكشف {world.name}</Link>
      </div>

      {/* arrival stamp */}
      <div className="grid place-items-center">
        <svg viewBox="0 0 200 200" className="w-44 rotate-[-9deg] md:w-52" role="img" aria-label={`ختم الوصول: ${trip.to.name}`}>
          <circle cx="100" cy="100" r="88" fill="none" stroke="#B5323A" strokeWidth="5" opacity="0.85" />
          <circle cx="100" cy="100" r="74" fill="none" stroke="#B5323A" strokeWidth="1.6" strokeDasharray="3 4" opacity="0.85" />
          <text x="100" y="80" textAnchor="middle" fontSize="15" fill="#B5323A" fontWeight="700">وصول</text>
          <text x="100" y="112" textAnchor="middle" fontSize="26" fill="#B5323A" fontWeight="800">{trip.to.countryCode}</text>
          <text x="100" y="136" textAnchor="middle" fontSize="14" fill="#B5323A">{trip.to.name}</text>
          <text x="100" y="156" textAnchor="middle" fontSize="11" fill="#B5323A">{new Date(trip.arrivedAt).toLocaleDateString("en-GB")}</text>
        </svg>
      </div>
    </div>
  );
}
