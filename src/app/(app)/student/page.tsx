import Link from "next/link";
import { ArrowLeft, CalendarClock, Target, Wallet, Briefcase, Gauge, KanbanSquare } from "lucide-react";
import { Card, CardHeader, Badge, Button, Progress } from "@/components/ui";
import { PathRoute } from "@/components/atlas/PathHero";
import StudyWorldTeaser from "@/components/atlas/StudyWorldTeaser";
import { levels, readiness, eligibleRoles, earnings, recentEvidence, SARA } from "@/lib/sara";
import { trackReadiness } from "@/lib/scoring";
import { PAYOUTS } from "@/lib/data";
import { sar, daysAgo, pc } from "@/lib/utils";
import { RoleGate } from "@/components/account";
import MyDashboard from "@/components/me/MyDashboard";

function DemoDashboard() {
  const blocker = readiness.blockers[0];
  // Scenario: the blocker reaches its minimum — computed with the same engine.
  const scenarioLevels = blocker ? { ...levels, [blocker.skill]: blocker.min } : levels;
  const scenarioReadiness = trackReadiness(scenarioLevels);
  const lastEvidence = recentEvidence[0];

  return (
    <div className="space-y-6">
      {/* the night-atlas hero: greeting, the student's route, and a window onto her study world */}
      <section className="atlas-night rise relative overflow-hidden rounded-[24px] p-6 shadow-float md:p-8">
        <div className="atlas-contours pointer-events-none absolute inset-0" />
        <div className="relative grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              <span className="font-medium text-[#FFB547]">الأحد، 27 سبتمبر</span>
              <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[#C9D2FF]">{SARA.track}</span>
              <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[#C9D2FF]"><span className="num">{SARA.hours}</span> ساعة أسبوعيًا</span>
            </div>
            <h1 className="mt-3 font-display text-[32px] font-bold leading-tight text-white md:text-[42px]">مساء الخير، سارة</h1>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#B9BEDD]">
              أنتِ في مرحلة «مشروع حقيقي» ضمن فريق «لوحة المبيعات». آخر دليل أُضيف إلى ملفك قبل <span className="num text-white">{daysAgo(lastEvidence.date)}</span> أيام.
            </p>
            <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] px-4 pb-4 pt-2">
              <div className="flex items-center justify-between pt-2 text-[12px] text-[#A6ACCD]">
                <span>رحلتك · الدورة <span className="num text-white">4</span></span>
                <span>كل تقييم يحدّث مؤشر جاهزيتك</span>
              </div>
              <PathRoute current="مشروع حقيقي" />
            </div>
          </div>
          <StudyWorldTeaser />
        </div>
      </section>

      {/* 1. one clear next step */}
      <Card className="rise relative overflow-hidden">
        <div className="relative flex flex-wrap items-center justify-between gap-6 p-6">
          <div className="max-w-2xl">
            <Badge tone="primary"><Target className="size-3.5" /> خطوتك التالية</Badge>
            <h2 className="mt-3 font-display text-[20px] font-bold leading-snug text-ink">ابدئي وحدة «SQL للمحللين» ثم تحدي <span className="ltr">JOIN</span></h2>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">
              <span className="ltr">SQL</span> هي المهارة الوحيدة تحت الحد الأدنى في مسارك
              (<span className="num">{pc(blocker?.level)}</span> من <span className="num">{pc(blocker?.min)}</span>).
              إذا وصلتِ الحد ترتفع جاهزيتك إلى <span className="num font-semibold text-evidence">{pc(scenarioReadiness.score)}</span>.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button href="/student/challenge">ابدئي <ArrowLeft className="size-4" /></Button>
            <Button href="/student/profile?skill=sql" variant="secondary">لماذا هذه الخطوة؟</Button>
          </div>
        </div>
      </Card>

      {/* 2. three numbers that matter */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/student/readiness" className="rounded-card border border-line bg-surface p-5 shadow-card transition hover:border-primary/40">
          <div className="flex items-center justify-between text-[13px] text-muted">الجاهزية للمسار <Gauge className="size-4 text-faint" /></div>
          <div className="num mt-2 text-[26px] font-bold leading-none text-ink">{pc(readiness.score)}</div>
          <Progress value={readiness.score} className="mt-3" />
        </Link>
        <Link href="/student/market" className="rounded-card border border-line bg-surface p-5 shadow-card transition hover:border-primary/40">
          <div className="flex items-center justify-between text-[13px] text-muted">مشاريع تناسبك الآن <Briefcase className="size-4 text-faint" /></div>
          <div className="num mt-2 text-[26px] font-bold leading-none text-ink">{eligibleRoles}</div>
          <div className="mt-3 text-xs text-muted">أدوار مؤهلة لها في سوق المشاريع</div>
        </Link>
        <Link href="/student/earnings" className="rounded-card border border-line bg-surface p-5 shadow-card transition hover:border-primary/40">
          <div className="flex items-center justify-between text-[13px] text-muted">صافي الأرباح <Wallet className="size-4 text-faint" /></div>
          <div className="num mt-2 text-[26px] font-bold leading-none text-earn">{sar(earnings.net)}</div>
          <div className="mt-3 text-xs text-muted">من <span className="num">{PAYOUTS.length}</span> مشاريع مكتملة</div>
        </Link>
      </div>

      {/* 3. what you are doing now, and what is coming */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader icon={<KanbanSquare className="size-[18px]" />} title="مشروعك الحالي" subtitle="لوحة المبيعات · نخلة للتجزئة" />
          <div className="space-y-4 p-5">
            <div className="flex items-center justify-between text-[13px]"><span className="text-muted">دورك</span><span className="font-semibold text-ink">تجهيز وتنظيف البيانات</span></div>
            <div>
              <div className="mb-1.5 flex justify-between text-[13px]"><span className="text-muted">المرحلة 2 من 3</span><span className="num font-semibold text-ink">⁦55%⁩</span></div>
              <Progress value={55} />
            </div>
            <Button href="/student/workspace" variant="secondary" className="w-full">افتحي مساحة المشروع</Button>
          </div>
        </Card>

        <Card>
          <CardHeader icon={<CalendarClock className="size-[18px]" />} title="المواعيد القادمة" />
          <div className="space-y-3 p-5">
            {[
              { d: "30", m: "سبتمبر", t: "تسليم المرحلة 2: ملف البيانات الموحّد", s: "لوحة المبيعات · نخلة للتجزئة", tone: "risk" as const },
              { d: "3", m: "أكتوبر", t: "نقطة تحقق: SQL المتوسط", s: "تقييم آمن · 60 دقيقة · المساعد مغلق", tone: "primary" as const },
              { d: "8", m: "أكتوبر", t: "آخر موعد للتقديم على «تحليل أسباب التسرّب»", s: "واحة للاتصالات", tone: "primary" as const },
            ].map((x) => (
              <div key={x.t} className="flex gap-3">
                <div className={`grid w-12 shrink-0 place-items-center rounded-xl py-1.5 text-center ${x.tone === "risk" ? "bg-risk-soft text-risk" : "bg-primary-soft text-primary-ink"}`}>
                  <div className="num text-lg font-bold leading-none">{x.d}</div>
                  <div className="text-[10px]">{x.m}</div>
                </div>
                <div className="min-w-0">
                  <div className="text-[14px] font-medium leading-snug text-ink">{x.t}</div>
                  <div className="text-[12px] text-muted">{x.s}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  return <RoleGate role="student" demo={<DemoDashboard />}><MyDashboard /></RoleGate>;
}
