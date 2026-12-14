"use client";
// A company posts a real project. Nothing is invented for it: the company writes what it needs.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, X } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { useAuth } from "@/components/account";
import { authError, supabase } from "@/lib/cloud/supabase";
import { LEVELS, MODES, SKILL_SUGGESTIONS, checkProject, type ProjectInput } from "@/lib/market";
import { cn } from "@/lib/utils";

const field = "w-full rounded-xl border border-line bg-surface-2 px-3.5 text-[15px] text-ink placeholder:text-faint focus:border-primary focus:outline-none";

function Choice<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="grid gap-1.5 text-[13px] font-medium text-ink">{label}
      <div className="flex gap-1.5" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)}
            className={cn("h-10 flex-1 rounded-xl border text-[14px] transition", value === o ? "border-primary bg-primary-soft font-semibold text-primary-ink" : "border-line bg-surface text-muted hover:text-ink")}>{o}</button>
        ))}
      </div>
    </div>
  );
}

export default function PostProjectForm() {
  const router = useRouter();
  const { session, profile } = useAuth();
  const [p, setP] = useState<ProjectInput>({ title: "", summary: "", deliverables: "", skills: [], budget: 2000, weeks: 3, mode: "فردي", level: "مبتدئ", seats: 1 });
  const [skill, setSkill] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const add = (s: string) => {
    const v = s.trim();
    if (v && !p.skills.includes(v) && p.skills.length < 8) setP({ ...p, skills: [...p.skills, v] });
    setSkill("");
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = checkProject(p);
    if (!r.ok) return setError(r.error);
    setBusy(true); setError(null);
    const { data, error } = await supabase()!.from("projects")
      .insert({ ...r.value, company_id: session!.user.id, company_name: (profile?.org || profile?.name || "شركة").slice(0, 80) })
      .select("id").single();
    setBusy(false);
    if (error) return setError(authError(error.message));
    router.push(`/company/projects/${data.id}?posted=1`);
  }

  return (
    <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
      <Card className="grid gap-4 p-5">
        <label className="grid gap-1.5 text-[13px] font-medium text-ink">عنوان المشروع
          <input className={cn(field, "h-11")} maxLength={90} required value={p.title} onChange={(e) => setP({ ...p, title: e.target.value })} placeholder="مثال: لوحة مبيعات شهرية لأربعة فروع" />
        </label>
        <label className="grid gap-1.5 text-[13px] font-medium text-ink">ما المشكلة وما المطلوب؟
          <textarea className={cn(field, "min-h-32 py-2.5 leading-7")} maxLength={1500} required value={p.summary} onChange={(e) => setP({ ...p, summary: e.target.value })}
            placeholder="اشرح الوضع الحالي، والبيانات أو الأدوات المتاحة، وما تريد أن يتغيّر بعد المشروع." />
          <span className="text-[12px] font-normal text-faint"><span className="num">{p.summary.trim().length}</span> / 1500 · 20 حرفًا على الأقل</span>
        </label>
        <label className="grid gap-1.5 text-[13px] font-medium text-ink">المخرجات المتوقعة (اختياري)
          <textarea className={cn(field, "min-h-20 py-2.5 leading-7")} maxLength={1000} value={p.deliverables} onChange={(e) => setP({ ...p, deliverables: e.target.value })} placeholder="لوحة Power BI + ملف شرح قصير + جلسة تسليم" />
        </label>
        <div className="grid gap-1.5 text-[13px] font-medium text-ink">المهارات المطلوبة
          <div className="flex flex-wrap gap-1.5">
            {p.skills.map((s) => (
              <span key={s} className="flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-[13px] text-primary-ink">
                {s}<button type="button" aria-label={`حذف ${s}`} onClick={() => setP({ ...p, skills: p.skills.filter((x) => x !== s) })}><X className="size-3.5" /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input className={cn(field, "h-11")} list="project-skills" value={skill} maxLength={40} placeholder="اكتب مهارة واضغط إضافة"
              onChange={(e) => setSkill(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(skill); } }} />
            <Button type="button" variant="secondary" aria-label="إضافة" onClick={() => add(skill)}><Plus className="size-4" /></Button>
          </div>
          <datalist id="project-skills">{SKILL_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
        </div>
      </Card>

      <div className="grid content-start gap-5">
        <Card className="grid gap-4 p-5">
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1.5 text-[13px] font-medium text-ink">الميزانية (ريال)
              <input className={cn(field, "num h-11")} type="number" min={0} max={1000000} step={100} required value={p.budget} onChange={(e) => setP({ ...p, budget: Number(e.target.value) })} />
            </label>
            <label className="grid gap-1.5 text-[13px] font-medium text-ink">المدة (أسابيع)
              <input className={cn(field, "num h-11")} type="number" min={1} max={26} required value={p.weeks} onChange={(e) => setP({ ...p, weeks: Number(e.target.value) })} />
            </label>
          </div>
          <Choice label="طريقة العمل" value={p.mode} options={MODES} onChange={(mode) => setP({ ...p, mode, seats: mode === "فردي" ? 1 : Math.max(2, p.seats) })} />
          {p.mode === "فريق" && (
            <label className="grid gap-1.5 text-[13px] font-medium text-ink">عدد الطلاب
              <input className={cn(field, "num h-11")} type="number" min={2} max={10} value={p.seats} onChange={(e) => setP({ ...p, seats: Number(e.target.value) })} />
            </label>
          )}
          <Choice label="المستوى" value={p.level} options={LEVELS} onChange={(level) => setP({ ...p, level })} />
        </Card>
        {error && <p role="alert" className="rounded-xl bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>}
        <Button type="submit" size="lg" disabled={busy}>{busy && <Loader2 className="size-4 animate-spin" />} انشر المشروع</Button>
        <p className="text-[12px] text-faint">يظهر المشروع للطلاب فورًا باسم «{profile?.org || profile?.name}». تقدر تغلقه في أي وقت من لوحة الشركة.</p>
      </div>
    </form>
  );
}
