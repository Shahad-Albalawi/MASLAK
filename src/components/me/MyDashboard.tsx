"use client";
// The signed-in student's own dashboard: her name, her real progress, and one next step that follows from it.
import Link from "next/link";
import { ArrowLeft, BookOpen, Briefcase, Target, Timer, Users } from "lucide-react";
import { Badge, Button, Card, CardHeader, Progress } from "@/components/ui";
import StudyWorldTeaser from "@/components/atlas/StudyWorldTeaser";
import { lastWeek } from "@/lib/sessionHistory";
import { STATUS_AR } from "@/lib/market";
import { pc } from "@/lib/utils";
import { useMine } from "./useMine";

function greeting(h: number) {
  return h < 12 ? "صباح الخير" : "مساء الخير";
}

export default function MyDashboard() {
  const me = useMine();
  const week = lastWeek(me.sessions);
  const current = me.stats.find((s) => s.next) ?? null;              // first course with something left
  const practicalDue = me.stats.find((s) => !s.next && !s.practicalPassed);
  const started = me.track.done > 0 || me.evidence.length > 0;
  const apps = me.apps ?? [];
  const accepted = apps.filter((a) => a.status === "accepted");

  // one next step, in this order: start learning → finish the current lesson → practical test → apply to a project
  const next = !started
    ? { t: "ابدأ أول درس في مسارك", d: "شاهد الدرس الأول (مجاني) ثم اجتز الكويز القصير بعده. كل خطوة تُحسب في تقدّمك.", href: current ? `/student/learn/${current.id}` : "/student/learn", cta: "ابدأ التعلّم" }
    : practicalDue
      ? { t: `الاختبار العملي: ${practicalDue.title}`, d: "أنهيت دروس هذا الكورس. الاختبار العملي يثبت المهارة في ملفك.", href: `/student/learn/${practicalDue.id}/practical`, cta: "ابدأ الاختبار" }
      : current
        ? { t: `أكمل «${current.title}»`, d: `الدرس التالي: ${current.next!.title}`, href: `/student/learn/${current.id}`, cta: "أكمل" }
        : { t: "قدّم على مشروع حقيقي", d: "أنهيت المسار. اختر مشروعًا من الشركات وأرسل طلبك.", href: "/student/market", cta: "سوق المشاريع" };

  return (
    <div className="space-y-6">
      <section className="atlas-night rise relative overflow-hidden rounded-[24px] p-6 shadow-float md:p-8">
        <div className="atlas-contours pointer-events-none absolute inset-0" />
        <div className="relative grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <div className="flex flex-col">
            {me.org && <span className="w-fit rounded-full border border-white/15 px-2.5 py-0.5 text-[13px] text-[#C9D2FF]">{me.org}</span>}
            <h1 className="mt-3 font-display text-[32px] font-bold leading-tight text-white md:text-[42px]">{greeting(new Date().getHours())}، {me.name}</h1>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#B9BEDD]">
              {started
                ? <>أنهيت <span className="num text-white">{me.track.done}</span> من <span className="num text-white">{me.track.total}</span> خطوة في مسار «تحليل البيانات».</>
                : "حسابك جاهز. كل ما تفعله هنا (الدروس، الاختبارات، جلسات المذاكرة، المشاريع) يُحفظ في حسابك."}
            </p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between text-[12px] text-[#A6ACCD]">
                <span>تقدّم المسار</span>
                <span className="num text-white">{pc(Math.round(me.track.share * 100))}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-[#FFB547]" style={{ width: `${me.track.share * 100}%` }} />
              </div>
            </div>
          </div>
          <StudyWorldTeaser />
        </div>
      </section>

      <Card className="rise">
        <div className="flex flex-wrap items-center justify-between gap-6 p-6">
          <div className="max-w-2xl">
            <Badge tone="primary"><Target className="size-3.5" /> خطوتك التالية</Badge>
            <h2 className="mt-3 font-display text-[20px] font-bold leading-snug text-ink">{next.t}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{next.d}</p>
          </div>
          <Button href={next.href}>{next.cta} <ArrowLeft className="size-4" /></Button>
        </div>
      </Card>

      <div className="grid gap-4 grid-cols-[minmax(0,1fr)] sm:grid-cols-3">
        <Link href="/student/learn" className="rounded-card border border-line bg-surface p-5 shadow-card transition hover:border-primary/40">
          <div className="flex items-center gap-2 text-[13px] text-muted"><BookOpen className="size-4" /> الدروس المكتملة</div>
          <div className="num mt-2 text-[26px] font-bold leading-none text-ink">{me.stats.reduce((a, s) => a + s.passed, 0)}</div>
          <div className="mt-2 text-[12px] text-muted">من <span className="num">{me.stats.reduce((a, s) => a + s.lessons, 0)}</span> درسًا</div>
        </Link>
        <Link href="/student/study-room" className="rounded-card border border-line bg-surface p-5 shadow-card transition hover:border-primary/40">
          <div className="flex items-center gap-2 text-[13px] text-muted"><Timer className="size-4" /> المذاكرة هذا الأسبوع</div>
          <div className="num mt-2 text-[26px] font-bold leading-none text-ink">{Math.round(week.totalSeconds / 60)} <span className="text-[14px] font-normal text-muted">دقيقة</span></div>
          <div className="mt-2 text-[12px] text-muted"><span className="num">{week.sessions}</span> جلسات{week.focusShare !== null && <> · تركيز <span className="num">{pc(Math.round(week.focusShare * 100))}</span></>}</div>
        </Link>
        <Link href="/student/study-world/match" className="rounded-card border border-line bg-surface p-5 shadow-card transition hover:border-primary/40">
          <div className="flex items-center gap-2 text-[13px] text-muted"><Users className="size-4" /> زملاء المذاكرة</div>
          <div className="num mt-2 text-[26px] font-bold leading-none text-ink">{me.partners ?? "—"}</div>
          <div className="mt-2 text-[12px] text-muted">{me.partners ? "اضغط لفتح غرفتكم" : "ابحث عن زميل من مقررك"}</div>
        </Link>
      </div>

      <div className="grid gap-6 grid-cols-[minmax(0,1fr)] xl:grid-cols-2">
        <Card>
          <CardHeader title="كورساتك" action={<Link href="/student/learn" className="text-[13px] font-medium text-primary hover:underline">مسار التعلّم</Link>} />
          <div className="space-y-4 p-5">
            {me.stats.map((s) => (
              <Link key={s.id} href={`/student/learn/${s.id}`} className="block">
                <div className="mb-1.5 flex items-center justify-between text-[13px]">
                  <span className="font-medium text-ink">{s.title}</span>
                  <span className="text-muted"><span className="num">{s.passed}</span>/<span className="num">{s.lessons}</span>{s.practicalPassed && <> · <Badge tone="evidence">اجتاز العملي</Badge></>}</span>
                </div>
                <Progress value={(s.passed / s.lessons) * 100} tone={s.passed === s.lessons ? "evidence" : "primary"} />
              </Link>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader icon={<Briefcase className="size-[18px]" />} title="طلباتك على المشاريع" action={<Link href="/student/market" className="text-[13px] font-medium text-primary hover:underline">سوق المشاريع</Link>} />
          <div className="divide-y divide-line px-5 pb-2">
            {me.apps === null ? <p className="py-4 text-[14px] text-muted">جارٍ التحميل…</p>
              : apps.length === 0 ? <p className="py-4 text-[14px] text-muted">لم تتقدّم لأي مشروع بعد. المشاريع المنشورة تظهر في أعلى سوق المشاريع.</p>
              : apps.map((a) => (
                <Link key={a.id} href={`/student/market/live/${a.project_id}`} className="flex items-center gap-3 py-3.5">
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-ink">{a.projects?.title ?? "مشروع"}</div>
                    <div className="text-[12px] text-muted">{a.projects?.company_name}</div>
                  </div>
                  <Badge tone={a.status === "accepted" ? "evidence" : a.status === "declined" ? "neutral" : "info"}>{STATUS_AR[a.status]}</Badge>
                </Link>
              ))}
            {accepted.length > 0 && <p className="py-3 text-[12px] text-evidence">قُبلت في <span className="num">{accepted.length}</span> مشروع. تفاصيله في «فريقي».</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
