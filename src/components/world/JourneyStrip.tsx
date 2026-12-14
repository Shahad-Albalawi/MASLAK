"use client";
// In the study room: where this session is taking the student. Focus time here moves the plane.
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { Plane, MapPin } from "lucide-react";
import { getSessions, getServerSessions, subscribeSessions } from "@/lib/sessionHistory";
import { getTravel, getServerTravel, subscribeTravel, progress } from "@/lib/studyTravel";

const fmtMin = (sec: number) => { const m = Math.max(0, Math.ceil(sec / 60)); return m < 60 ? `${m} دقيقة` : `${Math.floor(m / 60)} س ${m % 60} د`; };

export default function JourneyStrip() {
  const sessions = useSyncExternalStore(subscribeSessions, getSessions, getServerSessions);
  const s = useSyncExternalStore(subscribeTravel, getTravel, getServerTravel);
  const total = useMemo(() => sessions.reduce((a, x) => a + (x.cameraUsed ? x.focusSeconds : 0), 0), [sessions]) + s.demoSeconds;
  const j = s.journey;
  const p = progress(s, total);

  return (
    <Link href="/student/study-world/travel"
      className="atlas-night group relative mb-5 flex items-center gap-4 overflow-hidden rounded-card px-5 py-4 shadow-card">
      <div className="atlas-contours pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-[#FFB547]">
        {j ? <Plane className="size-5" /> : <MapPin className="size-5" />}
      </div>
      <div className="relative min-w-0 flex-1">
        {j && p >= 1 ? (
          // the session took her all the way: the landing itself plays on the globe
          <span className="text-[15px] font-semibold text-white">
            وصلت إلى {j.to.name}! <span className="text-[#FFB547] group-hover:underline">شاهد الهبوط وافتح ختمك</span>
          </span>
        ) : j ? (
          <>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="text-[15px] font-semibold text-white">في الطريق إلى {j.to.name}</span>
              <span className="num text-[13px] text-[#C9D2FF]">باقي {fmtMin(j.est.hours * 3600 * (1 - p))} تركيز</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-l from-[#FFD58C] to-[#FFB547] transition-[width] duration-1000" style={{ width: `${p * 100}%` }} />
            </div>
          </>
        ) : (
          <span className="text-[15px] text-white">
            {s.home ? `أنت في ${s.home.name}.` : "كل جلسة تأخذك إلى مكان جديد."}{" "}
            <span className="font-semibold text-[#FFB547] group-hover:underline">اختر وجهتك قبل أن تبدأ</span>
          </span>
        )}
      </div>
    </Link>
  );
}
