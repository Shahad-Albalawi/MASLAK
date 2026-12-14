import Link from "next/link";
import { ArrowLeft, UserCheck } from "lucide-react";

/** The three ways to study around the world. Each has its own drawn emblem; the travel one is live. */
export default function WorldHub() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* 1. Study Travel */}
      <Link href="/student/study-world/travel"
        className="hub-card group relative flex min-h-[380px] flex-col overflow-hidden rounded-card border border-line p-6 shadow-float transition hover:-translate-y-1"
        style={{ background: "radial-gradient(120% 90% at 70% 20%, #23306B 0%, #0B1030 55%, #05081C 100%)" }}>
        <svg viewBox="0 0 240 200" className="hub-emblem mx-auto h-48 w-full" aria-hidden="true">
          <defs>
            <radialGradient id="hb-earth" cx="38%" cy="35%" r="70%"><stop offset="0" stopColor="#4C7BD9" /><stop offset="0.6" stopColor="#1C2E6E" /><stop offset="1" stopColor="#0B1030" /></radialGradient>
            <radialGradient id="hb-air" cx="50%" cy="50%" r="50%"><stop offset="0.82" stopColor="#8FB4FF" stopOpacity="0" /><stop offset="1" stopColor="#8FB4FF" stopOpacity="0.45" /></radialGradient>
          </defs>
          <circle cx="120" cy="104" r="78" fill="url(#hb-air)" />
          <circle cx="120" cy="104" r="64" fill="url(#hb-earth)" />
          <path d="M84 84c10-8 22-6 28 2s18 4 22-4M96 128c8 4 20 2 26-6M146 104c6 2 10 10 8 18" stroke="#6E93E6" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
          <path id="hb-route" d="M72 120 Q120 20 176 92" fill="none" stroke="#FFB547" strokeWidth="2.5" strokeDasharray="2 7" strokeLinecap="round" />
          <circle cx="72" cy="120" r="5" fill="#FFB547" /><circle cx="176" cy="92" r="5" fill="#F2F3FA" />
          <g className="hub-plane"><circle r="6" fill="#FFF1D6" /><circle r="13" fill="#FFB547" opacity="0.35" />
            <animateMotion dur="3.6s" repeatCount="indefinite" path="M72 120 Q120 20 176 92" /></g>
        </svg>
        <div className="mt-auto">
          <p className="text-[12px] font-medium text-[#FFB547]">ثلاثي الأبعاد · متاح الآن</p>
          <h2 className="mt-1 text-[22px] font-bold text-[#F2F3FA]">سفر المذاكرة</h2>
          <p className="mt-1.5 text-[14px] leading-6 text-[#C3C7E0]">اختر وجهتك على الكرة الأرضية، وكل ساعة تركيز تحرّكك على الطريق حتى تصل وتحصل على وسام الدولة.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#FFB547]">ابدأ رحلتك <ArrowLeft className="size-4 transition group-hover:-translate-x-1" /></span>
        </div>
      </Link>

      {/* 2. Study with someone */}
      <Link href="/student/study-world/together" className="hub-card group relative flex min-h-[380px] flex-col overflow-hidden rounded-card border border-line p-6 shadow-float transition hover:-translate-y-1"
        style={{ background: "radial-gradient(120% 90% at 30% 20%, #0F3B46 0%, #0A1E2A 60%, #06121A 100%)" }}>
        <svg viewBox="0 0 240 200" className="mx-auto h-48 w-full" aria-hidden="true">
          <circle cx="120" cy="104" r="66" fill="none" stroke="#2C6D78" strokeWidth="1.5" />
          <ellipse cx="120" cy="104" rx="66" ry="24" fill="none" stroke="#2C6D78" strokeWidth="1.2" />
          <ellipse cx="120" cy="104" rx="28" ry="66" fill="none" stroke="#2C6D78" strokeWidth="1.2" />
          <path d="M78 92 Q120 40 166 120" fill="none" stroke="#5EEAD4" strokeWidth="2.5" strokeLinecap="round" className="hub-link" />
          <circle cx="78" cy="92" r="7" fill="#5EEAD4" className="hub-pulse" /><circle cx="166" cy="120" r="7" fill="#5EEAD4" className="hub-pulse hub-pulse-2" />
        </svg>
        <div className="mt-auto">
          <p className="text-[12px] font-medium text-[#5EEAD4]">متاح الآن · برمز غرفة</p>
          <h2 className="mt-1 text-[22px] font-bold text-[#E6FFFA]">ذاكر مع أحد</h2>
          <p className="mt-1.5 text-[14px] leading-6 text-[#A7D3D3]">أنشئ غرفة وأرسل رمزها لزميلك في أي دولة: مؤقت بومودورو مشترك، وحالة كل واحد، ورسائل تشجيع.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#5EEAD4]">افتح غرفة <ArrowLeft className="size-4 transition group-hover:-translate-x-1" /></span>
        </div>
      </Link>

      {/* 3. Academic match */}
      <Link href="/student/study-world/match" className="group relative flex min-h-[380px] flex-col overflow-hidden rounded-card border border-line p-6 transition hover:-translate-y-0.5"
        style={{ background: "radial-gradient(120% 90% at 50% 15%, #3A2A72 0%, #1A1440 60%, #0E0A26 100%)" }}>
        <svg viewBox="0 0 240 200" className="mx-auto h-48 w-full" aria-hidden="true">
          {[[60, 70], [180, 70], [70, 150], [170, 150]].map(([x, y], i) => (
            <g key={i}><line x1="120" y1="108" x2={x} y2={y} stroke="#7C6BD9" strokeWidth="1.5" strokeDasharray="3 5" />
              <circle cx={x} cy={y} r="9" fill="#2A2160" stroke="#C4B5FD" strokeWidth="2" className="hub-node" style={{ animationDelay: `${i * 0.35}s` }} /></g>
          ))}
          <path d="M92 104 L120 90 L148 104 L120 118 Z" fill="#C4B5FD" /><path d="M104 110 v14 q16 10 32 0 v-14" fill="none" stroke="#C4B5FD" strokeWidth="3" />
        </svg>
        <div className="mt-auto">
          <p className="flex items-center gap-1.5 text-[12px] font-medium text-[#C4B5FD]"><UserCheck className="size-3.5" /> متاح الآن · بحسابك</p>
          <h2 className="mt-1 text-[22px] font-bold text-[#F3EEFF]">زميل من مقررك أو تخصصك</h2>
          <p className="mt-1.5 text-[14px] leading-6 text-[#CBC2EE]">نطابقك مع طلاب يدرسون نفس المقرر أو التخصص، وأوقاتهم تناسب وقتك.</p>
          <span className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#C4B5FD]">ابحث عن زميل <ArrowLeft className="size-4 transition group-hover:-translate-x-1" /></span>
        </div>
      </Link>
    </div>
  );
}
