import { Target, Bot, ShieldCheck, ListChecks, Upload, Clock, MessageSquareText, Shuffle, ArrowLeft, Ban } from "lucide-react";
import { Card, CardHeader, Badge, Button, PageHeader, SkillChip } from "@/components/ui";

const RUBRIC = [
  { c: "الربط الصحيح بين الجداول الأربعة (JOIN) دون تكرار الصفوف", p: 30 },
  { c: "إجماليات المبيعات لكل فرع وشهر مطابقة لكشف المحاسبة", p: 25 },
  { c: "التعامل مع المبيعات المرتجعة والقيم الفارغة", p: 20 },
  { c: "استعلامات مقروءة ومنظّمة (CTE وأسماء واضحة)", p: 15 },
  { c: "ملخص قصير: أي فرع يتراجع ولماذا", p: 10 },
];

export default function ChallengePage() {
  return (
    <div>
      <PageHeader
        eyebrow="وحدة «SQL للمحللين» · تحدٍّ"
        title={<>تحدي <span className="ltr">JOIN</span> والاستعلامات المجمّعة</>}
        subtitle="اكتبي استعلامات تُنتج تقرير مبيعات شهريًا لكل فرع من قاعدة بيانات متجر تجزئة."
        actions={<>
          <Badge tone="warn">الصعوبة: متوسطة</Badge>
          <Badge><Clock className="size-3.5" /> 90 دقيقة</Badge>
        </>}
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="mb-2 flex items-center gap-2 font-semibold text-ink"><Target className="size-4 text-primary" /> المطلوب</h3>
            <p className="text-[14px] leading-relaxed text-ink/90">
              قاعدة بيانات فيها أربعة جداول: <span className="ltr font-mono text-[13px]">branches</span>، <span className="ltr font-mono text-[13px]">orders</span>، <span className="ltr font-mono text-[13px]">order_items</span>، <span className="ltr font-mono text-[13px]">products</span> (≈ 48,000 صف).
              المطلوب استعلام يُخرج إجمالي المبيعات وعدد الطلبات ومتوسط السلة لكل فرع وشهر، مع استبعاد المرتجعات، ثم ملخص قصير لأهم ملاحظة.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-[13px] text-muted">المهارات:</span>
              <SkillChip>SQL · الربط JOIN</SkillChip><SkillChip>SQL · الاستعلامات المجمّعة</SkillChip><SkillChip>التواصل · ملخص تسليم</SkillChip>
            </div>
            <div className="mt-5 rounded-2xl bg-surface-2 p-4">
              <div className="mb-1 text-[13px] font-semibold text-ink">المخرَج المتوقع</div>
              <ul className="list-inside list-disc space-y-1 text-[13px] text-muted">
                <li>ملف <span className="ltr">monthly_report.sql</span> يعمل دون تعديل</li>
                <li>جدول النتائج (فرع × شهر)</li>
                <li>ملخص من 5 أسطر: أي فرع يتراجع ولماذا</li>
              </ul>
            </div>
          </Card>

          <Card>
            <CardHeader icon={<ListChecks className="size-[18px]" />} title="معايير التقييم" subtitle="يُصحَّح آليًا ثم يراجعه مرشد" />
            <div className="divide-y divide-line px-5 pb-3">
              {RUBRIC.map((r) => (
                <div key={r.c} className="flex items-center gap-4 py-3">
                  <span className="flex-1 text-[14px] text-ink">{r.c}</span>
                  <span className="num w-14 text-left font-bold text-primary">{r.p}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="mb-3 flex items-center gap-2 font-semibold text-ink"><ShieldCheck className="size-4 text-evidence" /> كيف نتأكد أن العمل عملك؟</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { i: MessageSquareText, t: "اشرحي حلك", d: "3 أسئلة قصيرة عن قراراتك بعد التسليم." },
                { i: Shuffle, t: "تعديل مفاجئ صغير", d: "تعديل صغير في المطلوب (مثل إضافة فئة منتج) خلال 10 دقائق." },
                { i: Bot, t: "سجل المساعد", d: "كل تفاعل مسجّل ويظهر كسياق، لا كعقوبة." },
              ].map((x) => (
                <div key={x.t} className="rounded-2xl border border-line p-4">
                  <x.i className="size-5 text-primary" />
                  <div className="mt-2 text-[14px] font-semibold text-ink">{x.t}</div>
                  <div className="text-[12px] leading-relaxed text-muted">{x.d}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12px] text-muted">لا ندّعي أن الغش مستحيل؛ نجعل الأدلة قابلة للتحقق ونوضح ظروف كل تقييم.</p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex items-center gap-2 font-semibold text-ink"><Bot className="size-[18px] text-primary" /> المساعد الذكي في هذا التحدي</div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {["اشرح", "تلميح", "تصحيح الأخطاء", "راجع طريقتي"].map((m) => <Badge key={m} tone="primary">{m}</Badge>)}
            </div>
            <div className="mt-3 flex items-center gap-2 text-[13px] text-muted"><Ban className="size-4 text-risk" /> لا يوجد وضع «الحل الكامل».</div>
            <p className="mt-3 text-[12px] leading-relaxed text-muted">هذا تحدٍّ «بمساعدة»، فيُسجَّل دليله كذلك. أداؤك المستقل يُقاس في نقطة التحقق مع إغلاق المساعد.</p>
          </Card>
          <Card className="p-5">
            <div className="mb-3 flex items-center gap-2 font-semibold text-ink"><Upload className="size-[18px] text-primary" /> التسليم</div>
            <div className="grid place-items-center rounded-2xl border-2 border-dashed border-line-strong p-6 text-center">
              <Upload className="size-6 text-faint" />
              <p className="mt-2 text-[13px] text-muted">يتم التسليم من داخل بيئة التقييم الآمنة</p>
            </div>
            <div className="mt-4 text-[12px] text-muted">المحاولات السابقة: لا يوجد</div>
            <Button href="/student/assessment" size="lg" className="mt-4 w-full">ادخلي بيئة التقييم الآمنة <ArrowLeft className="size-4" /></Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
