import Link from "next/link";
import { FileText, Lightbulb, Scale, UserCheck, Eye, Copy, Bot } from "lucide-react";
import { Card, CardHeader, Badge, Button, Progress, PageHeader, StrengthBadge, PreliminaryBadge, VerifiedBadge, Avatar, DemoNote, Fold } from "@/components/ui";
import { ContributionBar, COMPONENT_COLORS } from "@/components/charts";
import { skills, SARA, earnings } from "@/lib/sara";
import { TYPE_SHORT, WEIGHTS } from "@/lib/scoring";
import { PAYOUTS, SARA_EVIDENCE } from "@/lib/data";
import { cn, formatDate, pc } from "@/lib/utils";
import { RoleGate } from "@/components/account";
import MySkills from "@/components/me/MySkills";

const IMPROVE: Record<string, { t: string; h: string; adds: string }[]> = {
  python: [
    { t: "نقطة تحقق جديدة: هياكل البيانات", h: "≈ 3 ساعات", adds: "دليل مستقل حديث لأضعف قدرة لديك" },
    { t: "تحدي حل المشكلات المتقدمة", h: "≈ 4 ساعات", adds: "أول دليل على «حل المشكلات المتقدمة» خارج الاختبار" },
  ],
  pandas: [{ t: "نقطة تحقق: Pandas المتوسط", h: "60 دقيقة", adds: "دليل مستقل ثانٍ على التنظيف والتجميع" }, { t: "تحدي الأداء على بيانات كبيرة", h: "≈ 4 ساعات", adds: "أول دليل على قدرة «الأداء»" }],
  sql: [{ t: "وحدة SQL للمحللين + تحدي JOIN", h: "≈ 8 ساعات", adds: "يرفع قوة الأدلة من محدودة" }, { t: "دور في مشروع «تقرير مبيعات شهري»", h: "أسبوعان", adds: "أول دليل من مشروع — يُنهي وسم «تقدير أولي»" }],
  powerbi: [{ t: "وحدة لوحات Power BI", h: "≈ 12 ساعة", adds: "أدلة على DAX والنمذجة" }],
  viz: [{ t: "تحدي السرد بالبيانات", h: "≈ 4 ساعات", adds: "يعالج ملاحظة مقهى رواق مباشرة" }, { t: "نقطة تحقق: الرسم المناسب", h: "45 دقيقة", adds: "أول دليل مستقل في هذه المهارة" }],
  comm: [{ t: "ملخص تنفيذي في مشروعك الحالي", h: "ضمن المشروع", adds: "دليل جديد على «كتابة ملخص تسليم»" }],
};

async function DemoProfilePage({ searchParams }: { searchParams: Promise<{ skill?: string; view?: string }> }) {
  const { skill = "python", view } = await searchParams;
  const cur = skills.find((s) => s.id === skill) ?? skills[0];
  const isPublic = view === "public";
  const weights = WEIGHTS[cur.kind];
  const top = [...cur.components].filter((c) => c.score !== null).sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
  const missing = cur.components.filter((c) => c.score === null);

  return (
    <div>
      <PageHeader
        title="ملف المهارات المثبت بالأدلة"
        subtitle="كل نسبة هنا محسوبة من أدلة يمكن فتحها، مع من قيّمها وفي أي ظروف."
        actions={
          <div className="flex rounded-xl border border-line bg-surface p-1 text-[13px]">
            <Link href={`?skill=${cur.id}`} className={cn("rounded-lg px-3 py-1.5", !isPublic ? "bg-primary text-white dark:text-[#0a0e23]" : "text-muted")}>ملفي</Link>
            <Link href={`?skill=${cur.id}&view=public`} className={cn("flex items-center gap-1 rounded-lg px-3 py-1.5", isPublic ? "bg-primary text-white dark:text-[#0a0e23]" : "text-muted")}><Eye className="size-3.5" /> كما تراه الشركات</Link>
          </div>
        }
      />

      {isPublic ? <PublicProfile /> : (
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          {/* Skill list */}
          <div className="space-y-4">
            <Card className="overflow-hidden">
              <div className="px-4 pb-2 pt-4 text-[12px] font-medium text-faint">مهارات المسار · <span className="num">{skills.length}</span></div>
              {skills.map((s) => (
                <Link key={s.id} href={`?skill=${s.id}`}
                  className={cn("block border-r-[3px] px-4 py-3 transition", s.id === cur.id ? "border-primary bg-primary-soft/60" : "border-transparent hover:bg-surface-2")}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">{s.name}</span>
                    <span className="num text-lg font-bold text-ink">{pc(s.level)}</span>
                  </div>
                  <ContributionBar height={6} parts={s.components.map((c) => ({ value: c.contribution, color: COMPONENT_COLORS[c.type], label: c.label }))} />
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <StrengthBadge strength={s.strength} />
                    {s.preliminary && <PreliminaryBadge />}
                  </div>
                </Link>
              ))}
            </Card>
          </div>

          {/* Skill detail */}
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-bold text-ink">{cur.name}</h2>
                    <StrengthBadge strength={cur.strength} />
                    {cur.preliminary && <PreliminaryBadge />}
                  </div>
                  <p className="mt-1 text-[13px] text-muted">آخر تحديث: {formatDate(cur.lastUpdated)} · <span className="num">{cur.evidence.length}</span> أدلة · {cur.strengthReason}</p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-line bg-surface-2/60 p-4">
                  <div className="text-[12px] text-muted">المستوى المرجّح</div>
                  <div className="num mt-1 text-4xl font-bold text-ink">{pc(cur.level)}</div>
                  <div className="mt-1 text-[11px] text-muted">{cur.preliminary ? "تغطية الأوزان " + Math.round(cur.coverage * 100) + "% — لا يُقارن بدرجة مكتملة" : "كل مكوّنات النموذج مغطاة تقريبًا"}</div>
                </div>
                <div className="rounded-2xl border border-line p-4">
                  <div className="flex items-center gap-1 text-[12px] text-muted"><UserCheck className="size-3.5" /> أداء مستقل (المساعد مغلق)</div>
                  <div className="num mt-1 text-2xl font-bold text-ink">{cur.independent ? `${pc(cur.independent.score)}` : "—"}</div>
                  <div className="mt-1 text-[11px] text-muted">{cur.independent ? <><span className="num">{cur.independent.count}</span> {cur.independent.count === 1 ? "تقييم" : "تقييمات"} · آخرها {formatDate(cur.independent.last!, false)}</> : "لا توجد نقطة تحقق مستقلة بعد"}</div>
                </div>
                <div className="rounded-2xl border border-line p-4">
                  <div className="flex items-center gap-1 text-[12px] text-muted"><Bot className="size-3.5" /> أداء بمساعدة المساعد</div>
                  <div className="num mt-1 text-2xl font-bold text-ink">{cur.assisted ? `${pc(cur.assisted.score)}` : "—"}</div>
                  <div className="mt-1 text-[11px] text-muted">{cur.assisted ? <><span className="num">{cur.assisted.count}</span> {cur.assisted.count === 1 ? "مهمة" : "مهام"} · آخرها {formatDate(cur.assisted.last!, false)}</> : "لم يُستخدم المساعد في هذه المهارة"}</div>
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-primary-soft/60 p-4">
                <div className="mb-1 flex items-center gap-2 text-[14px] font-semibold text-primary-ink"><Lightbulb className="size-4" /> لماذا {pc(cur.level)}؟</div>
                <p className="text-[14px] leading-relaxed text-ink">
                  أعلى مكوّن لديكِ «{top[0].label}» (<span className="num">{top[0].score}</span>)، وأدناه «{top[top.length - 1].label}» (<span className="num">{top[top.length - 1].score}</span>).
                  {missing.length > 0 && <> لا توجد أدلة من {missing.map((m) => `«${m.label}»`).join(" و")}، لذلك وُزّع وزنها على المكوّنات الموجودة{cur.preliminary ? " وتُعرض الدرجة كتقدير أولي" : ""} — غياب الدليل لا يُحسب صفرًا.</>}
                  {cur.independent && cur.assisted && cur.assisted.score - cur.independent.score >= 8 && <> أداؤك المستقل أقل من أدائك بمساعدة بـ <span className="num">{cur.assisted.score - cur.independent.score}</span> نقطة، والفرق يوضح ما تحتاجين تثبيته دون مساعدة.</>}
                </p>
              </div>
            </Card>

            <Fold title={<><Scale className="size-4 text-primary" /> كيف حُسبت الدرجة؟</>}>
              <p className="px-5 pt-4 text-[12px] text-muted">متوسط كل نوع من الأدلة × وزنه بعد إعادة التوزيع. استخدام المساعد الذكي لا يدخل في الدرجة.</p>
              <div className="overflow-x-auto p-5">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="border-b border-line text-right text-[12px] text-faint">
                      <th className="pb-2 font-medium">المصدر</th><th className="pb-2 font-medium">عدد الأدلة</th><th className="pb-2 font-medium">المتوسط</th>
                      <th className="pb-2 font-medium">الوزن الاسمي</th><th className="pb-2 font-medium">الوزن الفعلي</th><th className="pb-2 text-left font-medium">المساهمة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cur.components.map((c) => (
                      <tr key={c.type} className={cn("border-b border-line/70", c.score === null && "text-faint")}>
                        <td className="py-3"><span className="flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: COMPONENT_COLORS[c.type] }} />{c.label}</span></td>
                        <td className="num py-3">{c.count}</td>
                        <td className="py-3">{c.score === null ? <Badge>لا دليل بعد</Badge> : <div className="flex items-center gap-2"><Progress value={c.score} className="w-20" /><span className="num">{c.score}</span></div>}</td>
                        <td className="num py-3">{pc(weights[c.type])}</td>
                        <td className="num py-3 font-medium">{c.effectiveWeight ? c.effectiveWeight.toFixed(1) + "%" : "—"}</td>
                        <td className="num py-3 text-left font-semibold">{c.contribution ? c.contribution.toFixed(1) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr><td colSpan={5} className="pt-3 font-semibold text-ink">المستوى المرجّح</td><td className="num pt-3 text-left text-base font-bold text-primary">{pc(cur.level)}</td></tr>
                  </tfoot>
                </table>
              </div>
            </Fold>

            <div className="grid gap-6 xl:grid-cols-2">
              <Card>
                <CardHeader title="القدرات داخل المهارة" subtitle="ما الذي تستطيعين فعله فعلًا، ودليل كل قدرة" />
                <div className="space-y-4 p-5">
                  {cur.capabilities.map((c) => (
                    <div key={c.id}>
                      <div className="mb-1.5 flex items-center justify-between text-[13px]">
                        <span className="font-medium text-ink">{c.name}</span>
                        {c.score === null ? <Badge tone="warn">لا دليل بعد</Badge> : <span className="text-muted"><span className="num font-semibold text-ink">{pc(c.score)}</span> · <span className="num">{c.count}</span> {c.count === 1 ? "دليل" : "أدلة"}</span>}
                      </div>
                      <Progress value={c.score ?? 0} tone={c.score === null ? "neutral" : c.score >= 60 ? "evidence" : c.score >= 45 ? "primary" : "warn"} />
                    </div>
                  ))}
                </div>
              </Card>

              <Card>
                <CardHeader title="كيف ترفعين هذه المهارة؟" subtitle="خطوات تضيف أدلة — المستوى يتحدد بعد تقييمها" />
                <div className="space-y-3 p-5">
                  {(IMPROVE[cur.id] ?? []).map((a) => (
                    <div key={a.t} className="flex items-center gap-3 rounded-2xl border border-line p-3.5">
                      <div className="min-w-0 flex-1">
                        <div className="text-[14px] font-medium text-ink">{a.t}</div>
                        <div className="text-[12px] text-muted">{a.adds} · {a.h}</div>
                      </div>
                      <Button href="/student/challenge" size="sm" variant="secondary">ابدئي</Button>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <Fold title={<><FileText className="size-4 text-primary" /> الأدلة (<span className="num">{cur.evidence.length}</span>)</>}>
              <div className="divide-y divide-line px-5 pb-2">
                {cur.evidence.map((e) => (
                  <div key={e.id} className="py-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={e.type === "project" ? "primary" : e.type === "review" ? "evidence" : "info"}>{TYPE_SHORT[e.type]}</Badge>
                      <span className="font-medium text-ink">{e.title}</span>
                      <Badge tone={e.condition === "independent" ? "neutral" : "primary"}>{e.condition === "independent" ? "مستقل" : "بمساعدة"}</Badge>
                      <span className="num mr-auto text-lg font-bold text-ink">{e.score}<span className="text-[12px] font-normal text-faint">/100</span></span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted">
                      <span>{formatDate(e.date)}</span>
                      <span className="flex items-center gap-1"><UserCheck className="size-3.5" /> {e.assessor}</span>
                      {e.artifact && <span className="ltr rounded-md bg-surface-2 px-1.5 font-mono text-[11px] text-ink">{e.artifact}</span>}
                    </div>
                    {e.note && <p className="mt-2 text-[13px] text-ink/80">{e.note}</p>}
                  </div>
                ))}
              </div>
            </Fold>
            <DemoNote>جميع الأدلة والمقيّمين أسماء وهمية.</DemoNote>
          </div>
        </div>
      )}
    </div>
  );

  function PublicProfile() {
    const evCount = SARA_EVIDENCE.length;
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex flex-wrap items-center gap-4">
              <Avatar initials="س" color={SARA.color} size={64} />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-bold text-ink">{SARA.name}</h2>
                  <VerifiedBadge />
                </div>
                <p className="text-[13px] text-muted">{SARA.track} · متاحة <span className="num">{SARA.hours}</span> ساعة أسبوعيًا</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              {[{ v: PAYOUTS.length, l: "مشاريع مكتملة" }, { v: `${pc(SARA.onTime)}`, l: "التسليم في الموعد" }, { v: evCount, l: "دليلًا موثّقًا" }].map((x) => (
                <div key={x.l} className="rounded-2xl bg-surface-2 p-3">
                  <div className="num text-2xl font-bold text-ink">{x.v}</div>
                  <div className="text-[12px] text-muted">{x.l}</div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title="المهارات" subtitle="المستوى المرجّح، قوة الأدلة، والأداء المستقل" />
            <div className="divide-y divide-line px-5 pb-2">
              {skills.map((s) => (
                <div key={s.id} className="grid grid-cols-[1fr_auto] items-center gap-3 py-3.5 md:grid-cols-[140px_1fr_auto]">
                  <div className="font-semibold text-ink">{s.name}</div>
                  <div className="order-3 col-span-2 flex flex-wrap items-center gap-2 md:order-none md:col-span-1">
                    <Progress value={s.level} className="max-w-[220px]" />
                    <StrengthBadge strength={s.strength} />
                    {s.preliminary && <PreliminaryBadge />}
                    {s.independent && <span className="text-[12px] text-muted">مستقل: <span className="num font-semibold text-ink">{pc(s.independent.score)}</span></span>}
                  </div>
                  <div className="num text-left text-lg font-bold text-ink">{pc(s.level)}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card className="p-5">
            <div className="text-[13px] font-semibold text-ink">المشاريع المنجزة</div>
            <div className="mt-3 space-y-3">
              {PAYOUTS.map((p) => (
                <div key={p.project} className="flex items-center justify-between text-[13px]">
                  <div><div className="font-medium text-ink">{p.project}</div><div className="text-muted">{p.company}</div></div>
                  <Badge tone="earn"><span className="num">{p.rating}</span>/5</Badge>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] text-muted">متوسط التقييم <span className="num">{earnings.avgRating.toFixed(1)}</span> من 5.</p>
          </Card>
          <Card className="p-5">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-ink"><Bot className="size-4 text-primary" /> سلوك استخدام المساعد</div>
            <ul className="mt-3 space-y-2 text-[13px] text-muted">
              <li>• يُستخدم للإرشاد وتصحيح الأخطاء؛ لا حلول كاملة (غير متاحة أصلًا).</li>
              <li>• تشرح حلولها في نهاية كل تقييم آمن.</li>
              <li>• طلبت تلميحات مستوى 3 في تحدٍّ واحد من أصل 5.</li>
            </ul>
          </Card>
          <Card className="p-5">
            <p className="text-[12px] text-muted">هذه النسخة لا تعرض الملاحظات الخاصة ولا توصيات التحسين الداخلية.</p>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-surface-2 p-2">
              <span className="ltr flex-1 truncate text-[12px] text-ink">maslak.sa/p/sara-alharbi</span>
              <Button size="sm" variant="secondary"><Copy className="size-3.5" /> نسخ</Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }
}

export default function Page(props: { searchParams: Promise<{ skill?: string; view?: string }> }) {
  return <RoleGate role="student" demo={<DemoProfilePage {...props} />}><MySkills /></RoleGate>;
}
