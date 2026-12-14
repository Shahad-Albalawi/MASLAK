"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, Clock, Play, X, Radio, ListChecks, CheckCircle2, MessageSquareText, Shuffle, ArrowRight } from "lucide-react";
import { Assistant, MODES, type Msg } from "./assistant";
import { Button, Badge } from "@/components/ui";
import { LogoMark } from "@/components/logo";
import { cn } from "@/lib/utils";

// Sara's work in progress (23 minutes in) — it has a real bug: counting after
// joining order_items inflates the number of orders.
const STARTER = `-- Monthly sales report per branch
SELECT b.name                            AS branch,
       DATE_TRUNC('month', o.created_at) AS month,
       COUNT(o.id)                       AS orders,
       SUM(oi.qty * oi.unit_price)       AS sales
FROM orders o
JOIN order_items oi ON oi.order_id = o.id
JOIN branches b     ON b.id = o.branch_id
GROUP BY b.name, month
ORDER BY month, sales DESC;

-- TODO: exclude returned orders
-- TODO: average basket per order`;

const RESULT = [
  ["الملز", "2026-08", "3,905", "191,240"],
  ["العليا", "2026-08", "3,512", "176,030"],
  ["النرجس", "2026-08", "2,988", "131,870"],
  ["السويدي", "2026-08", "1,874", "77,310"],
];

const RULES = [
  "أدوات الذكاء الاصطناعي الخارجية ليست جزءًا من التقييم.",
  "المساعد الداخلي متاح بأوضاع محددة، وكل تفاعل يُسجَّل.",
  "النسخ من خارج بيئة التقييم يُسجَّل كحدث «لصق كبير».",
  "بعد التسليم: 3 أسئلة «اشرحي حلك» وتعديل مفاجئ صغير.",
];

export default function AssessmentPage() {
  const [secs, setSecs] = useState(90 * 60 - 23 * 60 - 14);
  const [ran, setRan] = useState(false);
  const [log, setLog] = useState<(Msg & { at: string })[]>([]);
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);

  useEffect(() => {
    const t = setInterval(() => setSecs((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  const mm = String(Math.floor(secs / 60)).padStart(2, "0"), ss = String(secs % 60).padStart(2, "0");
  const hints = log.filter((l) => l.mode === "hint");
  const maxHint = Math.max(0, ...hints.map((h) => h.level ?? 0));
  const refused = log.filter((l) => l.refused).length;

  return (
    <div className="flex h-dvh flex-col bg-bg">
      {/* Secure bar */}
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line bg-surface px-4">
        <LogoMark size={28} />
        <div className="flex items-center gap-2 rounded-lg bg-evidence-soft px-2.5 py-1 text-[13px] font-semibold text-evidence">
          <ShieldCheck className="size-4" /> بيئة التقييم الآمنة
        </div>
        <span className="hidden truncate text-[14px] font-medium text-ink md:inline">تحدي <span className="ltr">JOIN</span> والاستعلامات المجمّعة</span>
        <div className="mr-auto flex items-center gap-3">
          <span className="hidden items-center gap-1.5 text-[12px] text-muted sm:flex"><Radio className="pulse-dot size-3.5 text-risk" /> الجلسة مسجَّلة</span>
          <span className="num flex items-center gap-1.5 rounded-lg bg-surface-2 px-3 py-1 font-mono text-[15px] font-semibold text-ink"><Clock className="size-4 text-muted" /> {mm}:{ss}</span>
          <Button size="sm" onClick={() => setStep(1)}>تسليم</Button>
          <Link href="/student/challenge" aria-label="خروج" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2"><X className="size-4" /></Link>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[300px_1fr_360px]">
        {/* Instructions */}
        <aside className="hidden min-h-0 overflow-y-auto border-l border-line bg-surface p-5 lg:block">
          <h2 className="text-[15px] font-bold text-ink">المهمة</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">اكتبي استعلامًا يُخرج لكل فرع وشهر: عدد الطلبات، إجمالي المبيعات، ومتوسط السلة — مع استبعاد المرتجعات.</p>
          <div className="mt-5 flex items-center gap-2 text-[13px] font-semibold text-ink"><ListChecks className="size-4 text-primary" /> المعايير</div>
          <ul className="mt-2 space-y-2 text-[12px] text-muted">
            <li className="flex justify-between gap-2"><span>ربط صحيح دون تكرار</span><span className="num font-semibold text-ink">30</span></li>
            <li className="flex justify-between gap-2"><span>إجماليات مطابقة</span><span className="num font-semibold text-ink">25</span></li>
            <li className="flex justify-between gap-2"><span>المرتجعات والقيم الفارغة</span><span className="num font-semibold text-ink">20</span></li>
            <li className="flex justify-between gap-2"><span>استعلامات مقروءة</span><span className="num font-semibold text-ink">15</span></li>
            <li className="flex justify-between gap-2"><span>ملخص الملاحظة</span><span className="num font-semibold text-ink">10</span></li>
          </ul>
          <div className="mt-6 rounded-2xl border border-warn/30 bg-warn-soft p-4">
            <div className="text-[13px] font-semibold text-warn">قواعد التقييم</div>
            <ul className="mt-2 space-y-1.5 text-[12px] leading-relaxed text-ink/80">
              {RULES.map((r) => <li key={r}>• {r}</li>)}
            </ul>
          </div>
          <div className="mt-6">
            <div className="mb-2 text-[13px] font-semibold text-ink">سجل استخدام المساعد</div>
            {log.length === 0 ? <p className="text-[12px] text-faint">لا تفاعلات بعد.</p> : (
              <ul className="space-y-1.5">
                {log.map((l, i) => (
                  <li key={i} className="flex items-center justify-between gap-2 rounded-lg bg-surface-2 px-2.5 py-1.5 text-[11px]">
                    <span className="truncate text-ink">{l.refused ? "طلب مرفوض" : MODES.find((m) => m.id === l.mode)?.label}{l.level ? ` · مستوى ${l.level}` : ""}</span>
                    <span className="num text-faint">{l.at}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>

        {/* Editor */}
        <section className="flex min-h-0 flex-col">
          <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-2">
            <div className="flex gap-1 text-[12px]">
              <span className="ltr rounded-md bg-surface-2 px-2 py-1 font-mono text-ink">monthly_report.sql</span>
              <span className="ltr rounded-md px-2 py-1 font-mono text-faint">schema.md</span>
            </div>
            <Button size="sm" variant="secondary" onClick={() => setRan(true)}><Play className="size-3.5 -scale-x-100" /> تشغيل</Button>
          </div>
          <div className="min-h-0 flex-1 overflow-auto bg-[#0d1130] p-0" dir="ltr">
            <div className="flex font-mono text-[13px] leading-6">
              <div className="select-none px-3 py-4 text-right text-[#4b5280]">
                {STARTER.split("\n").map((_, i) => <div key={i}>{i + 1}</div>)}
              </div>
              <textarea defaultValue={STARTER} spellCheck={false} aria-label="محرر الاستعلام"
                className="min-h-[420px] flex-1 resize-none bg-transparent py-4 pl-1 pr-4 text-[#dfe3ff] outline-none" />
            </div>
          </div>
          <div className="h-56 shrink-0 overflow-auto border-t border-line bg-surface">
            <div className="flex items-center justify-between px-4 py-2 text-[12px]">
              <span className="font-semibold text-ink">النتائج</span>
              {ran && <span className="text-warn">نُفّذ في 0.21 ث · تنبيه تلقائي: عدد الطلبات أعلى من عدد الطلبات الفعلي في أغسطس (4,091)</span>}
            </div>
            {ran ? (
              <table className="w-full text-[13px]">
                <thead><tr className="border-y border-line bg-surface-2 text-right text-[12px] text-muted">{["الفرع", "الشهر", "الطلبات", "المبيعات"].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}</tr></thead>
                <tbody>{RESULT.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn("px-4 py-2", i > 0 && "num")}>{c}</td>)}</tr>)}</tbody>
              </table>
            ) : <p className="px-4 text-[13px] text-faint">اضغطي «تشغيل» لعرض النتائج.</p>}
          </div>
        </section>

        {/* Assistant */}
        <aside className="hidden min-h-0 border-r border-line bg-surface lg:block">
          <Assistant onLog={(m) => setLog((l) => [...l, { ...m, at: `${mm}:${ss}` }])} />
        </aside>
      </div>

      {/* Submit flow */}
      {step > 0 && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#0a0e23]/60 p-4 backdrop-blur-sm">
          <div className="rise w-full max-w-lg rounded-3xl border border-line bg-surface p-6 shadow-float">
            {step === 1 && (<>
              <h3 className="text-lg font-bold text-ink">مراجعة قبل التسليم</h3>
              <dl className="mt-4 space-y-2 text-[14px]">
                <div className="flex justify-between"><dt className="text-muted">الوقت المستخدم</dt><dd className="num font-semibold text-ink">{90 - Math.ceil(secs / 60)} دقيقة</dd></div>
                <div className="flex justify-between"><dt className="text-muted">تفاعلات المساعد</dt><dd className="num font-semibold text-ink">{log.length}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">أعلى مستوى تلميح</dt><dd className="num font-semibold text-ink">{maxHint || "—"}</dd></div>
                <div className="flex justify-between"><dt className="text-muted">طلبات مرفوضة</dt><dd className="num font-semibold text-ink">{refused}</dd></div>
              </dl>
              <p className="mt-4 rounded-xl bg-surface-2 p-3 text-[12px] leading-relaxed text-muted">سيُسجَّل هذا الدليل «بمساعدة» إن استخدمتِ المساعد. التلميحات لا تخصم من درجتك؛ تظهر كسياق للدليل.</p>
              <div className="mt-5 flex gap-2"><Button onClick={() => setStep(2)} className="flex-1">متابعة: اشرحي حلك</Button><Button variant="secondary" onClick={() => setStep(0)}>رجوع</Button></div>
            </>)}
            {step === 2 && (<>
              <div className="flex items-center gap-2 text-lg font-bold text-ink"><MessageSquareText className="size-5 text-primary" /> اشرحي حلك</div>
              <div className="mt-4 space-y-3">
                {["لماذا كان عدد الطلبات أكبر من المتوقع، وكيف أصلحتِه؟", "كيف تأكدتِ أن الإجماليات لا تتكرر؟", "ماذا يحدث للفرع الذي لا مبيعات له في شهر ما؟"].map((q) => (
                  <label key={q} className="block">
                    <span className="text-[13px] font-medium text-ink">{q}</span>
                    <textarea rows={2} className="mt-1 w-full rounded-xl border border-line bg-surface-2 p-2.5 text-[13px] text-ink focus:border-primary focus:outline-none" />
                  </label>
                ))}
              </div>
              <div className="mt-5 flex gap-2"><Button onClick={() => setStep(3)} className="flex-1">التالي: التعديل المفاجئ</Button></div>
            </>)}
            {step === 3 && (<>
              <div className="flex items-center gap-2 text-lg font-bold text-ink"><Shuffle className="size-5 text-primary" /> تعديل مفاجئ — 10 دقائق</div>
              <p className="mt-3 text-[14px] leading-relaxed text-muted">الإدارة تريد التقرير نفسه لكن <span className="font-semibold text-ink">لفئة «العناية الشخصية» فقط</span>. عدّلي استعلامك وأعيدي تشغيله.</p>
              <div className="mt-4 rounded-2xl border border-evidence/30 bg-evidence-soft p-4 text-[13px]">
                <div className="flex items-center gap-2 font-semibold text-evidence"><CheckCircle2 className="size-4" /> بعد إنهاء التعديل يُرسل تسليمك للتصحيح</div>
                <p className="mt-1 text-ink/80">تصحيح آلي فوري + مراجعة مرشد خلال 48 ساعة. يُضاف الدليل إلى ملفك بعد اكتمال التقييم.</p>
              </div>
              <div className="mt-5 flex gap-2">
                <Button href="/student/profile?skill=sql" className="flex-1">إنهاء وإرسال <ArrowRight className="size-4 rotate-180" /></Button>
              </div>
              <div className="mt-3"><Badge tone="info">عرض توضيحي — لا يُحفظ شيء</Badge></div>
            </>)}
          </div>
        </div>
      )}
    </div>
  );
}
