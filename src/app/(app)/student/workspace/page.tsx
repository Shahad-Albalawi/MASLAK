import { CheckCircle2, Circle, Clock, Lock, FileSpreadsheet, FileText, MessageSquare, RefreshCcw, Bot, Send, Upload, ShieldCheck } from "lucide-react";
import { Card, CardHeader, Badge, Button, PageHeader, Avatar, Progress } from "@/components/ui";
import { PROJECTS, STUDENTS, PLATFORM_FEE } from "@/lib/data";
import { formTeam } from "@/lib/scoring";
import { cn, sar, pc } from "@/lib/utils";

const MILESTONES = [
  { t: "فحص البيانات وخطة العمل", share: 0, due: "21 سبتمبر", status: "accepted" as const, note: "قُبلت بعد تعديل واحد" },
  { t: "ملف البيانات الموحّد ونموذج المؤشرات", share: 0.4, due: "30 سبتمبر", status: "active" as const, note: "قيد التنفيذ · ⁦55%⁩" },
  { t: "لوحة Power BI والملخص والعرض", share: 0.6, due: "8 أكتوبر", status: "upcoming" as const, note: "تبدأ بعد قبول المرحلة 2" },
];

const COLS = [
  { t: "للعمل", items: [{ t: "توثيق خطوة التحديث", who: "sara" }, { t: "صفحة الفروع في اللوحة", who: "omar" }] },
  { t: "قيد التنفيذ", items: [{ t: "توحيد صيغ التواريخ (الهجري/الميلادي)", who: "sara" }, { t: "استعلامات المؤشرات الأسبوعية", who: "yousef" }] },
  { t: "للمراجعة", items: [{ t: "إزالة المكرر ومطابقة الإجماليات", who: "sara" }] },
  { t: "منجز", items: [{ t: "قاموس البيانات", who: "yousef" }, { t: "خطة العمل", who: "sara" }, { t: "نموذج أولي للوحة", who: "lina" }] },
];

export default function WorkspacePage() {
  const p = PROJECTS.find((x) => x.id === "sales-dashboard")!;
  const team = formTeam(p).filter((t) => t.pick);
  const myShare = p.budget * 0.25;
  const who = (id: string) => STUDENTS.find((s) => s.id === id)!;

  return (
    <div>
      <PageHeader
        eyebrow={`${p.company} · فريق من ${team.length} أعضاء`}
        title={p.title}
        subtitle="المرحلة 2 من 3 · التسليم القادم 30 سبتمبر"
        actions={<>
          <div className="flex -space-x-2 space-x-reverse">{team.map((t) => <span key={t.role.id} className="rounded-full ring-2 ring-bg"><Avatar initials={t.pick!.student.initials} color={t.pick!.student.color} size={32} /></span>)}</div>
          <Button href="/company/review"><Upload className="size-4" /> تسليم المرحلة 2</Button>
        </>}
      />

      <Card className="mb-6 p-5">
        <div className="grid gap-4 md:grid-cols-3">
          {MILESTONES.map((m, i) => (
            <div key={m.t} className={cn("relative rounded-2xl border p-4", m.status === "active" ? "border-primary/40 bg-primary-soft/40" : "border-line")}>
              <div className="flex items-center gap-2">
                {m.status === "accepted" ? <CheckCircle2 className="size-5 text-evidence" /> : m.status === "active" ? <Clock className="size-5 text-primary" /> : <Circle className="size-5 text-faint" />}
                <span className="text-[12px] text-muted">المرحلة <span className="num">{i + 1}</span> · {m.due}</span>
              </div>
              <div className="mt-2 font-semibold text-ink">{m.t}</div>
              <div className="mt-1 text-[12px] text-muted">{m.note}</div>
              {m.status === "active" && <Progress value={55} className="mt-3" />}
              <div className="mt-3 flex items-center justify-between border-t border-line pt-2 text-[12px]">
                <span className="text-muted">دفعتك</span>
                {m.share === 0 ? <span className="text-faint">بدون دفعة</span> : (
                  <span className="flex items-center gap-1.5"><Lock className="size-3 text-earn" /><span className="num font-semibold text-earn">{sar(myShare * m.share)}</span><span className="text-faint">محجوزة</span></span>
                )}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[12px] text-muted">الدفعة تُصرف عند قبول الشركة للمرحلة، بعد خصم عمولة المنصة (<span className="num">{pc(PLATFORM_FEE * 100)}</span>).</p>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
            {COLS.map((c) => (
              <div key={c.t} className="rounded-card bg-surface-2/70 p-3">
                <div className="mb-3 flex items-center justify-between px-1 text-[13px] font-semibold text-ink">{c.t}<span className="num rounded-full bg-surface px-2 text-[11px] text-muted">{c.items.length}</span></div>
                <div className="space-y-2">
                  {c.items.map((it) => {
                    const s = who(it.who);
                    return (
                      <div key={it.t} className={cn("rounded-xl border bg-surface p-3 shadow-soft", it.who === "sara" ? "border-primary/30" : "border-line")}>
                        <div className="text-[13px] font-medium leading-snug text-ink">{it.t}</div>
                        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted"><Avatar initials={s.initials} color={s.color} size={20} /> {s.name.split(" ")[0]}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <Card>
            <CardHeader icon={<RefreshCcw className="size-[18px]" />} title="طلبات التعديل" subtitle="تعديلان مشمولان لكل مرحلة" />
            <div className="p-5">
              <div className="rounded-2xl border border-line p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="evidence">مغلق</Badge>
                  <span className="text-[14px] font-medium text-ink">المرحلة 1 · تعديل 1 من 2</span>
                  <span className="mr-auto text-[12px] text-muted">نخلة للتجزئة · 19 سبتمبر</span>
                </div>
                <p className="mt-2 text-[13px] text-ink/85">«فرع السويدي يسجّل التواريخ بالهجري. نرجو أن تشمل الخطة تحويلها.»</p>
                <p className="mt-2 rounded-xl bg-surface-2 p-2.5 text-[12px] text-muted"><span className="font-medium text-ink">رد سارة:</span> أُضيفت خطوة تحويل التاريخ مع اختبار على 200 صف. — قُبلت المرحلة في 21 سبتمبر.</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader icon={<FileSpreadsheet className="size-[18px]" />} title="الملفات" subtitle="محمية — لا تُنزَّل خارج المنصة" />
            <div className="space-y-2 p-5">
              {[{ n: "sales_branches_raw.zip", s: "4 ملفات · 18MB", i: FileSpreadsheet }, { n: "data_dictionary.pdf", s: "يوسف · 2 صفحة", i: FileText }, { n: "sales_unified_v2.csv", s: "سارة · مسودة", i: FileSpreadsheet }].map((f) => (
                <div key={f.n} className="flex items-center gap-3 rounded-xl border border-line p-2.5">
                  <f.i className="size-5 text-primary" />
                  <div className="min-w-0 flex-1"><div className="ltr truncate text-[13px] font-medium text-ink">{f.n}</div><div className="text-[11px] text-muted">{f.s}</div></div>
                  <Lock className="size-3.5 text-faint" />
                </div>
              ))}
              <p className="flex items-center gap-1.5 pt-1 text-[11px] text-muted"><ShieldCheck className="size-3.5 text-evidence" /> الملفات تحمل علامة مائية باسم الفريق.</p>
            </div>
          </Card>
          <Card>
            <CardHeader icon={<MessageSquare className="size-[18px]" />} title="نقاش الفريق" />
            <div className="space-y-3 p-5 text-[13px]">
              {[{ w: "yousef", t: "رفعت قاموس البيانات، راجعوا تسمية الأعمدة قبل الدمج." }, { w: "sara", t: "تمام، سأعتمد أسماءه في ملف التوحيد اليوم." }, { w: "omar", t: "أحتاج الملف الموحّد قبل الخميس لأبدأ الصفحات." }].map((m, i) => {
                const s = who(m.w);
                return <div key={i} className="flex gap-2"><Avatar initials={s.initials} color={s.color} size={26} /><div className="rounded-xl bg-surface-2 px-3 py-2"><div className="text-[11px] font-semibold text-ink">{s.name.split(" ")[0]}</div><div className="text-ink/85">{m.t}</div></div></div>;
              })}
              <div className="flex items-center gap-2 pt-1">
                <input placeholder="اكتبي رسالة…" aria-label="رسالة للفريق" className="h-9 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-[13px] focus:border-primary focus:outline-none" />
                <button aria-label="إرسال" className="grid size-9 place-items-center rounded-xl bg-primary text-white dark:text-[#0a0e23]"><Send className="size-4 -scale-x-100" /></button>
              </div>
            </div>
          </Card>
          <Card className="flex items-start gap-3 p-5">
            <Bot className="mt-0.5 size-5 shrink-0 text-primary" />
            <div className="text-[13px]">
              <div className="font-semibold text-ink">المساعد في وضع المشروع</div>
              <p className="mt-1 text-muted">يساعد في الشرح وتصحيح الأخطاء، ولا يرسل بيانات الشركة خارج المنصة ولا يولّد التسليمات نيابة عن الفريق.</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
