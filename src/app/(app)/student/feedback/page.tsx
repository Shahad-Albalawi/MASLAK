import { Star, Clock, MessageSquareText, FileCheck2, ArrowLeft, Orbit, PartyPopper } from "lucide-react";
import { Card, CardHeader, Badge, Button, PageHeader, Progress, StrengthBadge, PreliminaryBadge, Ring } from "@/components/ui";
import { Radar } from "@/components/charts";
import { SARA_EVIDENCE, PLATFORM_FEE, PROJECTS, type Evidence } from "@/lib/data";
import { saraSkills, trackReadiness, levelsOf, eligibleRoleCount } from "@/lib/scoring";
import { SARA } from "@/lib/sara";
import { sar, pc, sg } from "@/lib/utils";

// Evidence produced by the Sales Dashboard project once the company accepts it.
// Company rating is folded into each project score (no double counting).
const NEW_EVIDENCE: Evidence[] = [
  { id: "n1", skill: "pandas", type: "project", title: "لوحة المبيعات — توحيد بيانات 4 فروع", score: 78, date: "2026-10-08", condition: "assisted", capabilities: ["pd-clean", "pd-agg"], assessor: "نخلة للتجزئة + م. خالد الدوسري" },
  { id: "n2", skill: "python", type: "project", title: "لوحة المبيعات — دالة التوحيد القابلة لإعادة الاستخدام", score: 72, date: "2026-10-08", condition: "assisted", capabilities: ["py-fn", "py-io"], assessor: "نخلة للتجزئة + م. خالد الدوسري" },
  { id: "n3", skill: "comm", type: "task", title: "ملخص التسليم لإدارة نخلة", score: 82, date: "2026-10-08", condition: "independent", capabilities: ["cm-write"], assessor: "معايير الملخص التنفيذي" },
  { id: "n4", skill: "comm", type: "review", title: "تقييم الزملاء — لوحة المبيعات", score: 85, date: "2026-10-09", condition: "independent", capabilities: ["cm-team"], assessor: "يوسف المطيري — زميل فريق" },
];

export default function FeedbackPage() {
  const before = saraSkills();
  const after = saraSkills([...SARA_EVIDENCE, ...NEW_EVIDENCE]);
  const lvBefore = levelsOf(SARA), lvAfter = Object.fromEntries(after.map((s) => [s.id, s.level]));
  const rBefore = trackReadiness(lvBefore), rAfter = trackReadiness(lvAfter);
  const gross = 3500 * 0.25;
  const changed = after.filter((s, i) => s.level !== before[i].level || s.strength !== before[i].strength);

  return (
    <div>
      <PageHeader
        eyebrow="لوحة المبيعات · نخلة للتجزئة · عرض توضيحي لما بعد الإغلاق"
        title="اكتمل المشروع وتحدّث مؤشر جاهزيتك"
        subtitle="قبلت الشركة المرحلة الأخيرة. التقييم أضاف 4 أدلة جديدة، وأعاد المحرك حساب مهاراتك تلقائيًا."
        actions={<Badge tone="evidence"><PartyPopper className="size-3.5" /> مشروعك الرابع</Badge>}
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {[
          { i: Star, l: "تقييم الشركة", v: "4.7", s: "من 5", tone: "earn" },
          { i: FileCheck2, l: "جودة المخرجات", v: "88", s: "من 100 · بمعايير القبول", tone: "primary" },
          { i: Clock, l: "الالتزام بالموعد", v: "3/3", s: "مراحل في موعدها", tone: "evidence" },
          { i: MessageSquareText, l: "التواصل", v: "4.8", s: "من 5", tone: "primary" },
        ].map((k) => (
          <Card key={k.l} className="p-5">
            <div className="flex items-center gap-2 text-[13px] text-muted"><k.i className="size-4" /> {k.l}</div>
            <div className="mt-2 flex items-baseline gap-1.5"><span className="num text-3xl font-bold text-ink">{k.v}</span><span className="text-[12px] text-muted">{k.s}</span></div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <Card className="p-6">
          <div className="flex items-center gap-2 font-semibold text-ink"><MessageSquareText className="size-4 text-primary" /> ملاحظات الشركة</div>
          <blockquote className="mt-3 rounded-2xl bg-surface-2 p-4 text-[15px] leading-relaxed text-ink">
            «ملف البيانات الموحّد كان دقيقًا ومطابقًا لكشف المحاسبة، والتوثيق سهّل علينا تحديث اللوحة. نتمنى في المرة القادمة ملخصًا أقصر للإدارة.»
          </blockquote>
          <div className="mt-2 text-[12px] text-muted">— مدير العمليات، نخلة للتجزئة</div>
          <div className="mt-6 rounded-2xl bg-earn-soft p-4">
            <div className="text-[13px] text-earn">صُرفت دفعتك</div>
            <div className="num mt-1 text-2xl font-bold text-earn">{sar(gross * (1 - PLATFORM_FEE))}</div>
            <div className="num mt-1 text-[12px] text-muted">{sar(gross)} حصة الدور − {sar(gross * PLATFORM_FEE)} عمولة المنصة ({pc(PLATFORM_FEE * 100)})</div>
          </div>
        </Card>

        <Card className="relative overflow-hidden">
          <CardHeader icon={<Orbit className="size-[18px]" />} title="تحديث مؤشر الجاهزية" subtitle="قبل المشروع مقابل بعده — محسوب من الأدلة الجديدة" />
          <div className="grid items-center gap-4 p-5 md:grid-cols-[1fr_200px]">
            <div className="twin-glow flex justify-center rounded-3xl">
              <Radar size={300} axes={after.map((s) => s.name)} series={[
                { label: "بعد", values: after.map((s) => s.level), color: "var(--primary)", fill: true },
                { label: "قبل", values: before.map((s) => s.level), color: "var(--faint)", dashed: true },
              ]} />
            </div>
            <div className="flex flex-col items-center gap-3 text-center">
              <Ring value={rAfter.score} size={110} stroke={9} tone="evidence" />
              <div className="text-[13px] text-muted">الجاهزية للمسار</div>
              <div className="num text-[15px] font-semibold text-ink">{pc(rBefore.score)} ← <span className="text-evidence">{pc(rAfter.score)}</span></div>
              <div className="num text-[12px] text-muted">أدوار مؤهلة: {eligibleRoleCount(lvBefore, PROJECTS)} ← {eligibleRoleCount(lvAfter, PROJECTS)}</div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader title="ما الذي تغيّر؟" subtitle="كل تغيير مرتبط بالدليل الذي سبّبه" />
        <div className="divide-y divide-line px-5 pb-2">
          {changed.map((s) => {
            const b = before.find((x) => x.id === s.id)!;
            const ev = NEW_EVIDENCE.filter((e) => e.skill === s.id);
            return (
              <div key={s.id} className="grid items-center gap-3 py-4 md:grid-cols-[140px_1fr_220px]">
                <div className="font-semibold text-ink">{s.name}</div>
                <div className="space-y-1 text-[12px] text-muted">{ev.map((e) => <div key={e.id}>+ {e.title} <span className="num font-semibold text-ink">({e.score})</span> · {e.assessor}</div>)}</div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-[13px]">
                    <span className="num text-muted">{pc(b.level)} ← <span className="font-bold text-ink">{pc(s.level)}</span></span>
                    <span className="num font-bold text-evidence">{sg(`+${s.level - b.level}`)}</span>
                  </div>
                  <Progress value={s.level} marker={b.level} tone="evidence" />
                  <div className="mt-1.5 flex gap-1.5">{b.strength !== s.strength ? <><StrengthBadge strength={b.strength} /> ← <StrengthBadge strength={s.strength} /></> : <StrengthBadge strength={s.strength} />}{s.preliminary && <PreliminaryBadge />}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button href="/student/readiness">افتحي المؤشر المحدّث <ArrowLeft className="size-4" /></Button>
        <Button href="/student/market" variant="secondary">المشروع التالي</Button>
      </div>
    </div>
  );
}
