"use client";

import { useState } from "react";
import { Sparkles, Loader2, ShieldAlert, Users, Clock, Gauge, Pencil, ArrowLeft, Lock, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, Badge, Button, SkillChip } from "@/components/ui";
import { PROJECTS, SKILLS } from "@/lib/data";
import { rankCandidates } from "@/lib/scoring";
import { cn, sar, pc } from "@/lib/utils";

const P = PROJECTS.find((x) => x.id === "sales-dashboard")!;

export function PostFlow() {
  const [phase, setPhase] = useState<"form" | "analyzing" | "result">("form");
  const [sensitivity, setSensitivity] = useState("متوسطة");

  const analyze = () => {
    setPhase("analyzing");
    setTimeout(() => setPhase("result"), 1400);
  };

  const field = "mt-1.5 w-full rounded-xl border border-line bg-surface-2 px-3 py-2.5 text-[14px] text-ink focus:border-primary focus:outline-none";

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
      <Card className="p-6">
        <div className="space-y-4">
          <label className="block"><span className="text-[13px] font-medium text-ink">عنوان المشروع</span><input className={field} defaultValue={P.title} /></label>
          <label className="block"><span className="text-[13px] font-medium text-ink">وصف المشروع</span><textarea rows={4} className={field} defaultValue={P.brief} /></label>
          <label className="block"><span className="text-[13px] font-medium text-ink">المخرجات المطلوبة</span><textarea rows={4} className={field} defaultValue={P.deliverables.join("\n")} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="text-[13px] font-medium text-ink">الميزانية (ر.س)</span><input className={cn(field, "num")} defaultValue="3,500" /></label>
            <label className="block"><span className="text-[13px] font-medium text-ink">المدة</span><input className={field} defaultValue="3 أسابيع" /></label>
          </div>
          <div>
            <span className="text-[13px] font-medium text-ink">حساسية البيانات</span>
            <div className="mt-1.5 flex gap-2">
              {["منخفضة", "متوسطة", "مرتفعة"].map((s) => (
                <button key={s} onClick={() => setSensitivity(s)} className={cn("flex-1 rounded-xl border py-2 text-[13px]", sensitivity === s ? "border-primary bg-primary-soft font-semibold text-primary-ink" : "border-line text-muted")}>{s}</button>
              ))}
            </div>
            <p className="mt-1.5 flex items-center gap-1 text-[12px] text-muted"><Lock className="size-3.5" /> الملفات تظهر للفريق المقبول فقط، داخل مساحة العمل، بعلامة مائية.</p>
          </div>
          <Button size="lg" className="w-full" onClick={analyze} disabled={phase === "analyzing"}>
            {phase === "analyzing" ? <><Loader2 className="size-4 animate-spin" /> جارٍ تحليل المشروع…</> : <><Sparkles className="size-4" /> حلّلوا المشروع بالذكاء الاصطناعي</>}
          </Button>
        </div>
      </Card>

      <div>
        {phase === "form" && (
          <Card className="grid h-full min-h-80 place-items-center border-dashed p-8 text-center">
            <div>
              <Sparkles className="mx-auto size-8 text-primary" />
              <p className="mt-3 font-semibold text-ink">سيستخرج التحليل المهارات والأدوار والمخاطر</p>
              <p className="mt-1 text-[13px] text-muted">وتستطيعون تعديل كل شيء قبل النشر.</p>
            </div>
          </Card>
        )}
        {phase === "analyzing" && (
          <Card className="space-y-4 p-6">
            {[70, 90, 55, 80].map((w, i) => <div key={i} className="h-4 animate-pulse rounded-full bg-surface-2" style={{ width: `${w}%` }} />)}
          </Card>
        )}
        {phase === "result" && (
          <div className="rise space-y-4">
            <Card>
              <CardHeader icon={<Sparkles className="size-[18px]" />} title="تحليل الذكاء الاصطناعي للمشروع" subtitle="مقترح قابل للتعديل — لا يُنشر شيء قبل موافقتك" action={<Button size="sm" variant="ghost"><Pencil className="size-3.5" /> تعديل</Button>} />
              <div className="grid grid-cols-2 gap-3 p-5 md:grid-cols-4">
                {[{ i: Gauge, l: "الصعوبة", v: P.difficulty }, { i: Clock, l: "الجهد", v: P.hours }, { i: Users, l: "التنفيذ", v: "فريق من 3–4" }, { i: ShieldAlert, l: "المخاطر", v: P.risk }].map((x) => (
                  <div key={x.l} className="rounded-xl bg-surface-2 p-3"><x.i className="size-4 text-primary" /><div className="mt-1.5 text-[11px] text-muted">{x.l}</div><div className="text-[14px] font-semibold text-ink">{x.v}</div></div>
                ))}
              </div>
              <div className="px-5 pb-2 text-[13px] text-muted"><span className="font-medium text-ink">سبب المخاطر:</span> {P.riskNote} لذلك يُقترح فريق ومرشد مراجِع.</div>
              <div className="p-5">
                <div className="mb-2 text-[12px] font-medium text-faint">المهارات المستخرجة</div>
                <div className="flex flex-wrap gap-1.5">{[...new Set(P.roles.flatMap((r) => r.requirements.map((q) => q.skill)))].map((s) => <SkillChip key={s}>{SKILLS[s].name}</SkillChip>)}<SkillChip>التفكير بالمؤشرات KPI</SkillChip></div>
              </div>
            </Card>
            <Card>
              <CardHeader title="الأدوار المقترحة" subtitle="لكل دور شروط أساسية وحصة من الميزانية" />
              <div className="divide-y divide-line px-5 pb-2">
                {P.roles.map((r) => {
                  const eligible = rankCandidates(r).filter((c) => c.fit.eligible).length;
                  return (
                    <div key={r.id} className="flex flex-wrap items-center gap-3 py-3.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 font-semibold text-ink">{r.name}{r.optional && <Badge>اختياري</Badge>}</div>
                        <div className="mt-1 flex flex-wrap gap-1 text-[12px] text-muted">
                          {r.requirements.map((q) => <span key={q.skill} className="rounded-md bg-surface-2 px-1.5">{SKILLS[q.skill].name} <span className="num">{pc(q.min ?? q.target)}</span> {q.min ? "على الأقل (أساسي)" : "مستهدف"}</span>)}
                        </div>
                      </div>
                      <Badge tone={eligible ? "evidence" : "warn"}><span className="num">{eligible}</span> مرشحين مؤهلين</Badge>
                      <span className="num w-24 text-left text-[13px] font-semibold text-earn">{sar(P.budget * r.share)}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card className="p-5">
              <div className="mb-2 text-[13px] font-semibold text-ink">شروط القبول المقترحة</div>
              <ul className="space-y-1.5 text-[13px] text-ink">{P.acceptance.map((a) => <li key={a} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-evidence" />{a}</li>)}</ul>
              <p className="mt-3 text-[12px] text-muted">تعديلان مشمولان لكل مرحلة · الدفع محجوز لكل مرحلة ويُصرف عند قبولك.</p>
              <Button href="/company/matches" size="lg" className="mt-4 w-full">انشروا واعرضوا المرشحين <ArrowLeft className="size-4" /></Button>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
