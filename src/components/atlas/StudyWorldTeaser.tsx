"use client";
// The dashboard's window onto «ذاكر حول العالم»: where the student is flying, and how far she has come.
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArrowLeft, Plane } from "lucide-react";
import { getSessions, getServerSessions, subscribeSessions } from "@/lib/sessionHistory";
import { getTravel, getServerTravel, subscribeTravel, progress, badges } from "@/lib/studyTravel";

export default function StudyWorldTeaser() {
  const sessions = useSyncExternalStore(subscribeSessions, getSessions, getServerSessions);
  const s = useSyncExternalStore(subscribeTravel, getTravel, getServerTravel);
  const total = useMemo(() => sessions.reduce((a, x) => a + (x.cameraUsed ? x.focusSeconds : 0), 0), [sessions]) + s.demoSeconds;
  const p = progress(s, total);
  const j = s.journey;
  const countries = badges(s).length;

  return (
    <Link href="/student/study-world/travel"
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur transition hover:border-[#FFB547]/40 hover:bg-white/[0.07]">
      <svg viewBox="0 0 220 120" className="mb-2 h-28 w-full" aria-hidden="true">
        <defs>
          <radialGradient id="tz-earth" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#4C7BD9" /><stop offset="0.65" stopColor="#1C2E6E" /><stop offset="1" stopColor="#0B1030" /></radialGradient>
        </defs>
        <circle cx="110" cy="70" r="58" fill="#8FB4FF" opacity="0.12" />
        <circle cx="110" cy="70" r="48" fill="url(#tz-earth)" />
        <path d="M70 84 Q110 4 156 64" fill="none" stroke="#8FA2FF" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round" />
        {/* lit part of the route = journey progress */}
        <path d="M70 84 Q110 4 156 64" fill="none" stroke="#FFB547" strokeWidth="3" strokeLinecap="round" pathLength={100}
              strokeDasharray={`${Math.max(2, p * 100)} 100`} />
        <circle cx="70" cy="84" r="4.5" fill="#FFB547" /><circle cx="156" cy="64" r="4.5" fill="#F2F3FA" />
      </svg>
      <p className="text-[12px] font-medium text-[#FFB547]">ذاكر حول العالم</p>
      {j ? (
        <>
          <p className="mt-1 font-display text-[20px] font-bold leading-snug text-white">في الطريق إلى {j.to.name}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-[#FFB547]" style={{ width: `${p * 100}%` }} />
          </div>
          <p className="num mt-2 text-[12px] text-[#A6ACCD]">{Math.round(p * 100)}٪ من {Math.round(j.est.km).toLocaleString("en-US")} كم</p>
        </>
      ) : (
        <p className="mt-1 font-display text-[20px] font-bold leading-snug text-white">{s.home ? `أنت في ${s.home.name}. إلى أين بعدها؟` : "كل جلسة مذاكرة تأخذك إلى مكان جديد"}</p>
      )}
      <span className="mt-auto flex items-center justify-between pt-4 text-[13px]">
        <span className="text-[#A6ACCD]"><span className="num text-white">{countries}</span> {countries === 1 ? "دولة" : "دول"} في جوازك</span>
        <span className="flex items-center gap-1 font-semibold text-[#FFB547]">{j ? "تابع الرحلة" : "ابدأ رحلة"} <ArrowLeft className="size-4 transition group-hover:-translate-x-1" /></span>
      </span>
      <Plane className="absolute left-4 top-4 size-4 text-white/30" />
    </Link>
  );
}
