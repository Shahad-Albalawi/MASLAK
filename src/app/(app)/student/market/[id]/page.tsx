import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, CircleAlert, Lock, FileCheck2, RefreshCcw, UserCog, Scale, Wallet, ArrowLeft } from "lucide-react";
import { Card, CardHeader, Badge, Button, Ring, PageHeader, Progress, Avatar, matchTone } from "@/components/ui";
import { PROJECTS, PLATFORM_FEE } from "@/lib/data";
import { projectMatch, formTeam } from "@/lib/scoring";
import { levels } from "@/lib/sara";
import { formatDate, sar, pc } from "@/lib/utils";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ id: p.id }));
}

export default async function ProjectDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = PROJECTS.find((x) => x.id === id);
  if (!p) notFound();
  const m = projectMatch(levels, p);
  const best = m.best;
  const team = p.mode === "فريق" ? formTeam(p) : null;
  const myPay = p.budget * best.role.share;

  return (
    <div>
      <Link href="/student/market" className="mb-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink"><ArrowLeft className="size-3.5 rotate-180" /> سوق المشاريع</Link>
      <PageHeader
        eyebrow={p.company}
        title={p.title}
        subtitle={p.brief}
        actions={<>
          <Badge>{p.mode}</Badge><Badge>{p.difficulty}</Badge>
          <Badge tone={p.risk === "منخفضة" ? "evidence" : "warn"}>مخاطر {p.risk}</Badge>
        </>}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="لماذا هذا التوافق؟" subtitle="أنسب دور لكِ في المشروع، مع كل متطلب ومستواكِ فيه" />
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-5">
                <Ring value={best.fit.score} size={96} stroke={8} tone={matchTone(best.fit.score, best.fit.eligible)} />
                <div className="flex-1">
                  <div className="text-[13px] text-muted">الدور المقترح</div>
                  <div className="text-lg font-bold text-ink">{best.role.name}</div>
                  <div className="mt-1">{best.fit.eligible ? <Badge tone="evidence"><CheckCircle2 className="size-3.5" /> تحققين كل الشروط الأساسية</Badge> : <Badge tone="warn"><CircleAlert className="size-3.5" /> شرط أساسي ناقص</Badge>}</div>
                </div>
              </div>
              <div className="mt-5 space-y-4">
                {best.fit.rows.map((r) => (
                  <div key={r.skill}>
                    <div className="mb-1.5 flex items-center justify-between text-[13px]">
                      <span className="flex items-center gap-2 font-medium text-ink">
                        {r.met ? <CheckCircle2 className="size-4 text-evidence" /> : r.belowMin ? <CircleAlert className="size-4 text-warn" /> : <span className="size-4 rounded-full border-2 border-line-strong" />}
                        {r.name}
                        {r.critical && <Badge tone={r.belowMin ? "warn" : "neutral"}>أساسية · الحد الأدنى <span className="num">{pc(r.min)}</span></Badge>}
                      </span>
                      <span className="text-muted"><span className="num font-semibold text-ink">{pc(r.level)}</span> / المستهدف <span className="num">{pc(r.target)}</span> · الوزن <span className="num">{pc(r.weight)}</span></span>
                    </div>
                    <Progress value={r.level} marker={r.target} tone={r.met ? "evidence" : r.belowMin ? "warn" : "primary"} />
                  </div>
                ))}
              </div>
              {m.roles.length > 1 && (
                <div className="mt-6 border-t border-line pt-4">
                  <div className="mb-2 text-[12px] font-medium text-faint">توافقك مع الأدوار الأخرى</div>
                  <div className="flex flex-wrap gap-2">
                    {m.roles.filter((r) => r.role.id !== best.role.id).map((r) => (
                      <span key={r.role.id} className="flex items-center gap-2 rounded-xl border border-line px-3 py-1.5 text-[12px]">
                        {r.role.name} <span className="num font-bold text-ink">{pc(r.fit.score)}</span>
                        {!r.fit.eligible && <span className="text-warn">ينقص {r.fit.blockers.map((b) => b.name).join("، ")}</span>}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader icon={<FileCheck2 className="size-[18px]" />} title="المخرجات" />
              <ul className="space-y-2 p-5 text-[14px] text-ink">{p.deliverables.map((d) => <li key={d} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />{d}</li>)}</ul>
            </Card>
            <Card>
              <CardHeader icon={<CheckCircle2 className="size-[18px]" />} title="شروط القبول" subtitle="تُقبل المرحلة عندما تتحقق" />
              <ul className="space-y-2 p-5 text-[14px] text-ink">{p.acceptance.map((d) => <li key={d} className="flex gap-2"><CheckCircle2 className="mt-1 size-4 shrink-0 text-evidence" />{d}</li>)}</ul>
            </Card>
          </div>

          {team && (
            <Card>
              <CardHeader title="الفريق المقترح" subtitle="مهارات متكاملة — كل عضو في الدور الأنسب له" action={<Link href="/student/team" className="text-[13px] font-medium text-primary hover:underline">تحليل الفريق</Link>} />
              <div className="grid gap-3 p-5 sm:grid-cols-2">
                {team.map(({ role, pick }) => (
                  <div key={role.id} className={`flex items-center gap-3 rounded-2xl border p-3 ${pick?.student.id === "sara" ? "border-primary/40 bg-primary-soft/50" : "border-line"}`}>
                    {pick ? <Avatar initials={pick.student.initials} color={pick.student.color} /> : <span className="grid size-9 place-items-center rounded-full border-2 border-dashed border-line-strong text-faint">?</span>}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-semibold text-ink">{pick ? pick.student.name : "لا يوجد مرشح مؤهل"}{pick?.student.id === "sara" && " (أنتِ)"}</div>
                      <div className="text-[12px] text-muted">{role.name}{role.optional && " · اختياري"}</div>
                    </div>
                    {pick && <span className="num text-[13px] font-bold text-ink">{pc(pick.fit.score)}</span>}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="text-[13px] text-muted">نصيبك من الميزانية ({best.role.name})</div>
            <div className="num mt-1 text-3xl font-bold text-earn">{sar(myPay)}</div>
            <dl className="mt-4 space-y-2 text-[13px]">
              <div className="flex justify-between"><dt className="text-muted">عمولة المنصة (<span className="num">{pc(PLATFORM_FEE * 100)}</span>)</dt><dd className="num text-ink">−{sar(myPay * PLATFORM_FEE)}</dd></div>
              <div className="flex justify-between border-t border-line pt-2"><dt className="font-semibold text-ink">الصافي لكِ</dt><dd className="num font-bold text-ink">{sar(myPay * (1 - PLATFORM_FEE))}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">المدة</dt><dd className="text-ink"><span className="num">{p.weeks}</span> أسابيع · {p.hours}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">آخر موعد للتقديم</dt><dd className="text-ink">{formatDate(p.deadline)}</dd></div>
            </dl>
            <Button href={best.fit.eligible ? (team ? "/student/team" : "/student/workspace") : "/student/simulate"} size="lg" className="mt-5 w-full" variant={best.fit.eligible ? "primary" : "secondary"}>
              {best.fit.eligible ? (team ? "انضمي للفريق المقترح" : "قدّمي على المشروع") : "شاهدي ما ينقصك في المحاكاة"}
            </Button>
          </Card>
          <Card className="p-5">
            <div className="mb-3 text-[13px] font-semibold text-ink">ضمانات التسليم</div>
            <ul className="space-y-3 text-[13px]">
              <li className="flex gap-2.5"><Wallet className="mt-0.5 size-4 shrink-0 text-earn" /><span className="text-muted"><span className="font-medium text-ink">الدفع محجوز لكل مرحلة</span> ويُصرف عند قبولها.</span></li>
              <li className="flex gap-2.5"><RefreshCcw className="mt-0.5 size-4 shrink-0 text-primary" /><span className="text-muted"><span className="font-medium text-ink">تعديلان مشمولان</span> لكل مرحلة؛ ما زاد يُتفق عليه.</span></li>
              <li className="flex gap-2.5"><UserCog className="mt-0.5 size-4 shrink-0 text-primary" /><span className="text-muted"><span className="font-medium text-ink">مرشد مراجِع</span> يفحص الجودة قبل وصولها للشركة.</span></li>
              <li className="flex gap-2.5"><Scale className="mt-0.5 size-4 shrink-0 text-primary" /><span className="text-muted"><span className="font-medium text-ink">عند التعثر أو الخلاف</span> يتدخل المرشد، ويُستبدل العضو المتعثر من قائمة البدلاء.</span></li>
            </ul>
          </Card>
          <Card className="flex items-start gap-3 p-5">
            <Lock className="mt-0.5 size-4 shrink-0 text-faint" />
            <p className="text-[12px] leading-relaxed text-muted">تفاصيل البيانات الحساسة وملفات الشركة تظهر بعد قبولك في المشروع، داخل مساحة العمل فقط.</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
