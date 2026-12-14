"use client";
// One country as its own small world: places open with study done there, each with a souvenir.
import { useMemo, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Lock, Sparkles, Gift, Clock } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";
import { getSessions, getServerSessions, subscribeSessions } from "@/lib/sessionHistory";
import { getTravel, getServerTravel, subscribeTravel, unlockedCount, secondsIn, LANDMARK_STEP_H } from "@/lib/studyTravel";
import { worldFor } from "@/lib/countryWorlds";

const CountryDiorama = dynamic(() => import("./diorama/CountryDiorama"), { ssr: false });

export default function CountryWorldView({ code }: { code: string }) {
  const sessions = useSyncExternalStore(subscribeSessions, getSessions, getServerSessions);
  const s = useSyncExternalStore(subscribeTravel, getTravel, getServerTravel);
  const total = useMemo(() => sessions.reduce((a, x) => a + (x.cameraUsed ? x.focusSeconds : 0), 0), [sessions]) + s.demoSeconds;
  const visit = s.history.find((t) => t.to.countryCode.toUpperCase() === code.toUpperCase());
  const world = useMemo(() => worldFor(code.toUpperCase(), visit?.to.country ?? "", visit?.to.name ?? ""), [code, visit?.to.country, visit?.to.name]);
  const open = unlockedCount(s, visit?.to.countryCode ?? code, total, world.places.length);
  const here = secondsIn(s, visit?.to.countryCode ?? code, total);
  const nextIn = Math.max(0, open * LANDMARK_STEP_H * 3600 - here);
  const [focus, setFocus] = useState<string | null>(null);
  const done = open === world.places.length;

  if (!visit) {
    return (
      <div className="atlas-night relative overflow-hidden rounded-[24px] p-10 text-center">
        <div className="atlas-contours pointer-events-none absolute inset-0" />
        <Lock className="relative mx-auto size-8 text-[#FFB547]" />
        <p className="relative mt-4 font-display text-[22px] font-bold text-white">لم تصل إلى هذه الدولة بعد</p>
        <p className="relative mt-2 text-[14px] text-[#B9BEDD]">سافر إليها بساعات مذاكرتك، ثم استكشفها من هنا.</p>
        <Button href="/student/study-world/travel" variant="earn" className="relative mt-6">اختر رحلة</Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="relative isolate h-[min(76vh,720px)] min-h-[520px] overflow-hidden rounded-[24px] border border-line shadow-float"
        style={{ background: `linear-gradient(180deg, ${world.sky[0]} 0%, ${world.sky[1]} 100%)` }}>
        <CountryDiorama world={world} unlocked={open} focus={focus} />

        <div className="absolute inset-x-3 top-3 z-10 flex flex-wrap items-start justify-between gap-3 sm:inset-x-5 sm:top-5">
          <div className="rounded-2xl bg-[#0B1030]/70 px-4 py-3 text-white backdrop-blur-md">
            <p className="text-[12px] text-[#FFD58C]">{visit.to.name} · {world.tagline}</p>
            <h2 className="font-display text-[26px] font-bold leading-tight">{world.name}</h2>
            <p className="num mt-1 text-[13px] text-[#C9D2FF]">اكتشفت {open} من {world.places.length} أماكن</p>
          </div>
          <Link href="/student/study-world/travel" className="flex items-center gap-1.5 rounded-xl bg-[#0B1030]/70 px-3 py-2 text-[13px] text-white backdrop-blur-md hover:bg-[#0B1030]/85">
            <ArrowRight className="size-4" /> الكرة الأرضية
          </Link>
        </div>

        {/* places, as a strip along the bottom */}
        <div className="absolute inset-x-3 bottom-3 z-10 flex gap-2 overflow-x-auto pb-1 sm:inset-x-5 sm:bottom-5">
          {world.places.map((p, i) => {
            const on = i < open;
            return (
              <button key={p.id} type="button" onClick={() => on && setFocus(p.id)} disabled={!on}
                className={cn("min-w-[170px] shrink-0 rounded-2xl px-4 py-3 text-start backdrop-blur-md transition",
                  on ? "bg-[#0B1030]/75 text-white hover:bg-[#0B1030]/90" : "bg-white/55 text-[#3A3F5C]",
                  focus === p.id && "ring-2 ring-[#FFB547]")}>
                <span className="flex items-center gap-1.5 text-[11px] opacity-80">{on ? p.city : <><Lock className="size-3" /> مقفل</>}</span>
                <span className="mt-0.5 block text-[14px] font-semibold">{p.name}</span>
                {!on && i === open && <span className="num mt-1 block text-[11px]">يُفتح بعد {Math.ceil(nextIn / 60)} دقيقة مذاكرة هنا</span>}
              </button>
            );
          })}
        </div>
      </section>

      {/* souvenirs + the next unlock */}
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-card border border-line bg-surface p-5 shadow-card">
          <h3 className="flex items-center gap-2 font-display text-[17px] font-bold text-ink"><Gift className="size-5 text-lamp" /> تذكارات {world.name}</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {world.places.map((p, i) => (
              <div key={p.id} className={cn("flex gap-3 rounded-xl border p-3", i < open ? "border-lamp/30 bg-lamp-soft" : "border-dashed border-line opacity-60")}>
                <div className={cn("grid size-10 shrink-0 place-items-center rounded-full", i < open ? "bg-lamp text-white" : "bg-surface-2 text-faint")}>
                  {i < open ? <Gift className="size-5" /> : <Lock className="size-4" />}
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-ink">{i < open ? p.souvenir : "تذكار مخفي"}</div>
                  <div className="text-[12px] leading-snug text-muted">{i < open ? p.note : `من ${p.name}`}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className={cn("rounded-card border p-5 shadow-card", done ? "border-lamp/50 bg-lamp-soft" : "border-line bg-surface")}>
          {done ? (
            <>
              <Sparkles className="size-7 text-lamp" />
              <p className="mt-3 font-display text-[20px] font-bold text-ink">مستكشف {world.name}</p>
              <p className="mt-1 text-[14px] text-muted">اكتشفت كل أماكنها. أُضيف وسام المستكشف إلى جوازك.</p>
            </>
          ) : (
            <>
              <Clock className="size-7 text-primary" />
              <p className="mt-3 font-display text-[20px] font-bold text-ink">المكان التالي</p>
              <p className="mt-1 text-[14px] text-muted">
                «{world.places[open]?.name}» يُفتح بعد <span className="num font-semibold text-ink">{Math.ceil(nextIn / 60)}</span> دقيقة مذاكرة مركّزة وأنت هنا.
              </p>
              <Button href="/student/study-room" variant="secondary" className="mt-4 w-full">ذاكر الآن</Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
