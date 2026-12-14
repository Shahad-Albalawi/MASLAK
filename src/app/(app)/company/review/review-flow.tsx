"use client";

import { useState } from "react";
import { CheckCircle2, CircleDashed, RefreshCcw, Star, FileSpreadsheet, Lock, ArrowLeft } from "lucide-react";
import { Card, CardHeader, Button } from "@/components/ui";
import { cn, sar } from "@/lib/utils";

const CHECKS = [
  { c: "تطابق الإجماليات مع كشف المحاسبة", r: "⁦100%⁩ — 12 شهرًا × 4 فروع", ok: true },
  { c: "صيغ التواريخ موحدة (بما فيها الهجري)", r: "0 قيم غير محوّلة", ok: true },
  { c: "التحديث بخطوة واحدة موثّقة", r: "دالة clean_branch + README", ok: true },
  { c: "لا صفوف مكررة", r: "أُزيل 312 صفًا مكررًا", ok: true },
];

function Stars({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1" dir="ltr">
      {[1, 2, 3, 4, 5].map((i) => (
        <button key={i} onClick={() => onChange(i)} aria-label={`${i} من 5`}>
          <Star className={cn("size-6", i <= value ? "fill-earn text-earn" : "text-line-strong")} />
        </button>
      ))}
    </div>
  );
}

export function ReviewFlow() {
  const [q, setQ] = useState(5), [d, setD] = useState(5), [c, setC] = useState(5);
  const [done, setDone] = useState<null | "accepted" | "revision">(null);
  const release = 3500 * 0.4;

  return (
    <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
      <div className="space-y-6">
        <Card>
          <CardHeader icon={<FileSpreadsheet className="size-[18px]" />} title="تسليم المرحلة 2: ملف البيانات الموحّد ونموذج المؤشرات" subtitle="سُلّم في 29 سبتمبر · قبل الموعد بيوم" />
          <div className="space-y-2 p-5">
            {[{ n: "sales_unified_final.csv", s: "48,212 صف · سارة الحربي" }, { n: "kpi_queries.sql", s: "14 استعلامًا · يوسف المطيري" }, { n: "README_update.md", s: "خطوات التحديث · سارة الحربي" }].map((f) => (
              <div key={f.n} className="flex items-center gap-3 rounded-xl border border-line p-3">
                <FileSpreadsheet className="size-5 text-primary" />
                <div className="flex-1"><div className="ltr text-[13px] font-medium text-ink">{f.n}</div><div className="text-[11px] text-muted">{f.s}</div></div>
                <Button size="sm" variant="ghost">معاينة</Button>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader title="فحص شروط القبول" subtitle="فحص آلي + مراجعة المرشد م. خالد الدوسري قبل وصول التسليم إليكم" />
          <div className="divide-y divide-line px-5 pb-2">
            {CHECKS.map((x) => (
              <div key={x.c} className="flex items-center gap-3 py-3">
                {x.ok ? <CheckCircle2 className="size-5 text-evidence" /> : <CircleDashed className="size-5 text-warn" />}
                <span className="flex-1 text-[14px] text-ink">{x.c}</span>
                <span className="text-[12px] text-muted">{x.r}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="p-5">
          <div className="font-semibold text-ink">تقييمكم</div>
          <p className="mt-1 text-[12px] text-muted">يدخل ضمن درجة دليل المشروع لكل عضو — لا يُحتسب مرتين.</p>
          <div className="mt-4 space-y-4">
            {[{ l: "جودة المخرجات", v: q, s: setQ }, { l: "الالتزام بالموعد", v: d, s: setD }, { l: "التواصل", v: c, s: setC }].map((x) => (
              <div key={x.l} className="flex items-center justify-between"><span className="text-[14px] text-ink">{x.l}</span><Stars value={x.v} onChange={x.s} /></div>
            ))}
          </div>
          <label className="mt-4 block"><span className="text-[13px] font-medium text-ink">ملاحظات للفريق</span>
            <textarea rows={3} className="mt-1.5 w-full rounded-xl border border-line bg-surface-2 p-2.5 text-[13px] text-ink focus:border-primary focus:outline-none" defaultValue="ملف دقيق ومطابق للمحاسبة، والتوثيق واضح. نتمنى ملخصًا أقصر للإدارة في المرحلة القادمة." />
          </label>
        </Card>

        {done === null ? (
          <Card className="p-5">
            <div className="flex items-center justify-between text-[13px]"><span className="text-muted">قبول المرحلة يصرف للفريق</span><span className="num font-bold text-earn">{sar(release)}</span></div>
            <div className="mt-4 flex gap-2">
              <Button className="flex-1" onClick={() => setDone("accepted")}><CheckCircle2 className="size-4" /> قبول المرحلة</Button>
              <Button variant="secondary" onClick={() => setDone("revision")}><RefreshCcw className="size-4" /> طلب تعديل</Button>
            </div>
            <p className="mt-3 text-[11px] text-muted">المتبقي من التعديلات المشمولة في هذه المرحلة: 2.</p>
          </Card>
        ) : done === "accepted" ? (
          <Card className="rise border-evidence/40 bg-evidence-soft/60 p-5">
            <div className="flex items-center gap-2 font-semibold text-evidence"><CheckCircle2 className="size-5" /> قُبلت المرحلة 2</div>
            <p className="mt-2 text-[13px] text-ink/85">صُرفت <span className="num font-semibold">{sar(release)}</span> من الحجز إلى الفريق. سيُضاف تقييمكم إلى أدلة كل عضو بعد إغلاق المشروع.</p>
            <Button href="/student/feedback" variant="secondary" className="mt-4">شاهدوا أثره على ملف سارة <ArrowLeft className="size-4" /></Button>
          </Card>
        ) : (
          <Card className="rise p-5">
            <div className="flex items-center gap-2 font-semibold text-ink"><RefreshCcw className="size-5 text-primary" /> طُلب تعديل (1 من 2)</div>
            <p className="mt-2 text-[13px] text-muted">أُرسلت ملاحظاتكم للفريق والمرشد. الدفعة تبقى محجوزة حتى القبول.</p>
            <Button variant="ghost" className="mt-2" onClick={() => setDone(null)}>تراجع</Button>
          </Card>
        )}
        <Card className="flex items-start gap-3 p-5"><Lock className="mt-0.5 size-4 shrink-0 text-faint" /><p className="text-[12px] text-muted">عند خلاف على القبول، يراجع المرشد التسليم مقابل شروط القبول المتفق عليها، ويصدر قرارًا خلال 3 أيام.</p></Card>
      </div>
    </div>
  );
}
