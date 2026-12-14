"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft, ArrowRight, Check, Briefcase, Wallet, Repeat, Rocket, Code2, BarChart3, PieChart, PenTool,
  ShieldCheck, Clock, Users, User, Info, Sparkles, Target, BookOpen,
} from "lucide-react";
import { LogoMark } from "@/components/logo";
import { Radar } from "@/components/charts";
import { Badge, Button } from "@/components/ui";
import { SKILLS, type SkillId } from "@/lib/data";
import { TRACKS } from "@/lib/synthetic";
import { cn } from "@/lib/utils";
import { cloudEnabled } from "@/lib/cloud/supabase";

const GOALS = [
  { id: "job", t: "أول وظيفة في المجال", d: "أريد ملفًا يقنع جهة التوظيف قبل التخرج", i: Briefcase },
  { id: "income", t: "دخل أثناء الدراسة", d: "مشاريع مدفوعة بجانب الجامعة", i: Wallet },
  { id: "switch", t: "تغيير مجالي", d: "أبني مهارات جديدة من الصفر", i: Repeat },
  { id: "freelance", t: "العمل الحر", d: "سجل مشاريع وتقييمات شركات", i: Rocket },
];

const TRACK_ICON: Record<string, typeof Code2> = { web: Code2, py: BarChart3, pbi: PieChart, ux: PenTool };

// Self-assessment is not evidence: it only seeds a starting estimate.
const SELF = [
  { id: 0, t: "لم أبدأ", v: 5 },
  { id: 1, t: "أعرف الأساسيات", v: 25 },
  { id: 2, t: "طبّقتها في تمارين", v: 40 },
  { id: 3, t: "طبّقتها في مشروع", v: 55 },
];

const PROJECT_TYPES = ["لوحات بيانات", "تحليل بيانات", "مواقع وصفحات هبوط", "واجهات برمجية API", "تصميم تجربة مستخدم", "تنظيف وتجهيز بيانات"];

const HOURS_PER_POINT = 0.5;
const MIN_LEVEL = 50;

const STEPS = ["حسابك", "هدفك", "المسار", "مستواك", "وقتك", "المشاريع", "مؤشرك"];

export function Wizard() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [goal, setGoal] = useState<string | null>(null);
  const [track, setTrack] = useState<string | null>(null);
  const [self, setSelf] = useState<Partial<Record<SkillId, number>>>({});
  const [diagnostic, setDiagnostic] = useState(true);
  const [hours, setHours] = useState(10);
  const [types, setTypes] = useState<string[]>([]);
  const [mode, setMode] = useState<"فردي" | "فريق" | "كلاهما">("كلاهما");

  const tr = TRACKS.find((t) => t.id === track);
  const estimates = useMemo(() => Object.fromEntries((tr?.skills ?? []).map((s) => [s, SELF[self[s] ?? 0].v])) as Record<SkillId, number>, [tr, self]);

  // Rough path to the first eligible project role: every technical skill of the
  // track has to reach the minimum; communication is built inside projects.
  const plan = useMemo(() => {
    const gaps = (tr?.skills ?? []).filter((s) => s !== "comm").map((s) => ({ s, gap: Math.max(0, MIN_LEVEL - estimates[s]) }));
    const totalHours = Math.round(gaps.reduce((a, g) => a + g.gap * HOURS_PER_POINT, 0));
    return { gaps: gaps.filter((g) => g.gap > 0).sort((a, b) => b.gap - a.gap), totalHours, weeks: Math.max(1, Math.ceil(totalHours / hours)) };
  }, [tr, estimates, hours]);

  const canNext = [name.trim().length > 1, !!goal, !!track, true, true, types.length > 0, true][step];
  const first = name.trim().split(" ")[0] || "";

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="flex h-16 items-center justify-between border-b border-line bg-surface px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2.5"><LogoMark /><span className="text-lg font-bold text-ink">مسلك</span></Link>
        <div className="hidden items-center gap-1 md:flex">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-1">
              <span className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px]",
                i === step ? "bg-primary-soft font-semibold text-primary-ink" : i < step ? "text-ink" : "text-faint")}>
                <span className={cn("grid size-5 place-items-center rounded-full text-[10px]", i < step ? "bg-primary text-white dark:text-[#0a0e23]" : i === step ? "border-2 border-primary" : "border border-line-strong")}>
                  {i < step ? <Check className="size-3" /> : <span className="num">{i + 1}</span>}
                </span>
                {s}
              </span>
              {i < STEPS.length - 1 && <span className="h-px w-3 bg-line-strong" />}
            </div>
          ))}
        </div>
        <span className="num text-[13px] text-muted md:hidden">{step + 1} / {STEPS.length}</span>
      </header>
      <div className="h-1 bg-surface-2"><div className="h-full bg-gradient-to-l from-primary to-primary-2 transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 md:py-14">
        <div key={step} className="rise">
          {step === 0 && (
            <Section title="لنبدأ بحسابك" sub="حساب واحد لكل رحلتك: التعلّم، الأدلة، المشاريع، والأرباح.">
              <div className="space-y-4">
                <Field label="الاسم الكامل"><input value={name} onChange={(e) => setName(e.target.value)} placeholder="مثال: سارة الحربي" className={INPUT} /></Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="الجامعة"><input placeholder="اسم الجامعة" className={INPUT} /></Field>
                  <Field label="التخصص"><input placeholder="مثال: نظم المعلومات" className={INPUT} /></Field>
                </div>
                <Field label="البريد الإلكتروني"><input type="email" dir="ltr" placeholder="name@gmail.com" autoComplete="email" className={cn(INPUT, "text-left")} /></Field>
                <p className="flex items-center gap-1.5 text-[12px] text-muted"><Info className="size-3.5" /> {cloudEnabled ? "بريدك الشخصي يكفي. تنشئ الحساب في آخر خطوة." : "نموذج أولي: لا يُنشأ حساب حقيقي ولا تُحفظ أي بيانات."}</p>
              </div>
            </Section>
          )}

          {step === 1 && (
            <Section title={`أهلًا ${first}، ما الذي تريد الوصول إليه؟`} sub="يساعدنا الهدف في ترتيب الخطوات المقترحة لك.">
              <div className="grid gap-3 sm:grid-cols-2">
                {GOALS.map((g) => (
                  <Choice key={g.id} on={goal === g.id} onClick={() => setGoal(g.id)}>
                    <g.i className="size-6 text-primary" />
                    <div className="mt-3 font-semibold text-ink">{g.t}</div>
                    <div className="text-[13px] text-muted">{g.d}</div>
                  </Choice>
                ))}
              </div>
            </Section>
          )}

          {step === 2 && (
            <Section title="اختر مسارك المهني" sub="يمكنك إضافة مسار ثانٍ لاحقًا.">
              <div className="grid gap-3 sm:grid-cols-2">
                {TRACKS.map((t) => {
                  const I = TRACK_ICON[t.id];
                  return (
                    <Choice key={t.id} on={track === t.id} onClick={() => { setTrack(t.id); setSelf({}); }}>
                      <I className="size-7 text-primary" />
                      <div className="mt-3 font-semibold text-ink">{t.name}</div>
                      <div className="mt-2 flex flex-wrap gap-1">{t.skills.map((s) => <span key={s} className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] text-muted">{SKILLS[s].name}</span>)}</div>
                    </Choice>
                  );
                })}
              </div>
            </Section>
          )}

          {step === 3 && tr && (
            <Section title="أين تقف الآن؟" sub="تقديرك الذاتي نقطة بداية فقط، ولا يُحسب دليلًا. أول دليل حقيقي يأتي من الاختبار التشخيصي.">
              <div className="space-y-3">
                {tr.skills.map((s) => (
                  <div key={s} className="rounded-2xl border border-line bg-surface p-4">
                    <div className="mb-2.5 font-semibold text-ink">{SKILLS[s].name}</div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {SELF.map((o) => (
                        <button key={o.id} onClick={() => setSelf({ ...self, [s]: o.id })}
                          className={cn("rounded-xl border px-2 py-2 text-[13px] transition", (self[s] ?? 0) === o.id ? "border-primary bg-primary-soft font-semibold text-primary-ink" : "border-line text-muted hover:border-line-strong")}>
                          {o.t}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <label className={cn("flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition", diagnostic ? "border-evidence/40 bg-evidence-soft/50" : "border-line bg-surface")}>
                  <input type="checkbox" checked={diagnostic} onChange={(e) => setDiagnostic(e.target.checked)} className="mt-1 size-4 accent-[var(--evidence)]" />
                  <div>
                    <div className="flex items-center gap-2 font-semibold text-ink"><ShieldCheck className="size-4 text-evidence" /> أضف اختبارًا تشخيصيًا (15 دقيقة)</div>
                    <p className="mt-0.5 text-[13px] text-muted">نقطة تحقق مستقلة والمساعد مغلق. تستبدل تقديرك الذاتي بأول دليل فعلي. يمكنك تأجيله.</p>
                  </div>
                </label>
              </div>
            </Section>
          )}

          {step === 4 && tr && (
            <Section title="كم ساعة تستطيع تخصيصها أسبوعيًا؟" sub="نستخدمها لتقدير المدة ولعدم ترشيحك لمشاريع تفوق وقتك.">
              <div className="rounded-3xl border border-line bg-surface p-6">
                <div className="flex items-end justify-between">
                  <span className="text-muted">ساعات أسبوعيًا</span>
                  <span className="num text-5xl font-bold text-primary">{hours}</span>
                </div>
                <input type="range" min={4} max={30} value={hours} onChange={(e) => setHours(Number(e.target.value))} aria-label="الساعات الأسبوعية"
                  className="mt-4 w-full accent-[var(--primary)]" style={{ direction: "rtl" }} />
                <div className="mt-1 flex justify-between text-[12px] text-faint"><span className="num">4</span><span className="num">30</span></div>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-surface-2 p-4">
                    <div className="flex items-center gap-1.5 text-[12px] text-muted"><Clock className="size-3.5" /> لبلوغ الحد الأدنى في مهارات المسار</div>
                    <div className="mt-1 text-xl font-bold text-ink">≈ <span className="num">{plan.totalHours}</span> ساعة</div>
                  </div>
                  <div className="rounded-2xl bg-surface-2 p-4">
                    <div className="flex items-center gap-1.5 text-[12px] text-muted"><Target className="size-3.5" /> أول دور مشروع تتأهل له</div>
                    <div className="mt-1 text-xl font-bold text-ink">بعد ≈ <span className="num">{plan.weeks}</span> {plan.weeks <= 2 ? "أسبوع" : "أسابيع"}</div>
                  </div>
                </div>
                <p className="mt-3 text-[12px] text-muted">تقدير أولي مبني على تقديرك الذاتي، ويتحدث بعد أول دليل.</p>
              </div>
            </Section>
          )}

          {step === 5 && (
            <Section title="أي المشاريع تفضّل؟" sub="اختر نوعًا واحدًا على الأقل. نرشّح لك ما يناسب مستواك منها.">
              <div className="flex flex-wrap gap-2">
                {PROJECT_TYPES.map((t) => {
                  const on = types.includes(t);
                  return (
                    <button key={t} onClick={() => setTypes(on ? types.filter((x) => x !== t) : [...types, t])}
                      className={cn("flex items-center gap-1.5 rounded-full border px-4 py-2 text-[14px] transition", on ? "border-primary bg-primary text-white dark:text-[#0a0e23]" : "border-line bg-surface text-ink hover:border-line-strong")}>
                      {on && <Check className="size-4" />}{t}
                    </button>
                  );
                })}
              </div>
              <div className="mt-8">
                <div className="mb-2 text-[14px] font-semibold text-ink">طريقة العمل</div>
                <div className="grid grid-cols-3 gap-2">
                  {([{ v: "فردي", i: User }, { v: "فريق", i: Users }, { v: "كلاهما", i: Sparkles }] as const).map((o) => (
                    <button key={o.v} onClick={() => setMode(o.v)} className={cn("flex items-center justify-center gap-2 rounded-2xl border py-3 text-[14px]", mode === o.v ? "border-primary bg-primary-soft font-semibold text-primary-ink" : "border-line bg-surface text-muted")}>
                      <o.i className="size-4" /> {o.v}
                    </button>
                  ))}
                </div>
              </div>
            </Section>
          )}

          {step === 6 && tr && (
            <div>
              <div className="text-center">
                <Badge tone="primary"><Sparkles className="size-3.5" /> نقطة البداية جاهزة</Badge>
                <h1 className="mt-4 text-3xl font-bold text-ink">مؤشر جاهزيتك جاهز يا {first}</h1>
                <p className="mx-auto mt-2 max-w-lg text-muted">الخط المتقطع يعني «تقدير ذاتي» وليس دليلًا. هذه صورة مبدئية ستتغير مع كل دليل تضيفه، وتصبح هي ما تراه الشركات.</p>
              </div>
              <div className="mt-8 grid items-center gap-6 md:grid-cols-[1.1fr_1fr]">
                <div className="twin-glow flex justify-center rounded-[32px] border border-line bg-surface p-4">
                  <Radar size={340} axes={tr.skills.map((s) => SKILLS[s].name)} series={[{ label: "تقدير ذاتي", values: tr.skills.map((s) => estimates[s]), color: "var(--primary)", fill: true, dashed: true }]} />
                </div>
                <div className="space-y-3">
                  <div className="rounded-2xl border border-warn/30 bg-warn-soft p-4 text-[13px]">
                    <div className="font-semibold text-warn">لماذا لا نعرض جاهزيتك بعد؟</div>
                    <p className="mt-1 text-ink/80">لديك <span className="num font-semibold">0</span> أدلة. الجاهزية والتوافق مع المشاريع يُحسبان من الأدلة فقط، حتى لا نعدك بما لم يثبت.</p>
                  </div>
                  <div className="rounded-2xl border border-line bg-surface p-4">
                    <div className="mb-3 text-[13px] font-semibold text-ink">خطواتك الثلاث الأولى</div>
                    <ol className="space-y-3 text-[13px]">
                      {[
                        diagnostic ? { i: ShieldCheck, t: "الاختبار التشخيصي", d: "15 دقيقة · أول دليل مستقل" } : { i: ShieldCheck, t: "نقطة تحقق أولى", d: "متى ما كنت جاهزًا" },
                        { i: BookOpen, t: `وحدة ${plan.gaps[0] ? SKILLS[plan.gaps[0].s].name : SKILLS[tr.skills[0]].name} الأساسية`, d: "أكبر فجوة عن الحد الأدنى" },
                        { i: Target, t: "أول تحدٍّ عملي", d: "بمساعدة المساعد الذكي" },
                      ].map((x, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <span className="num grid size-7 shrink-0 place-items-center rounded-lg bg-primary-soft text-[12px] font-bold text-primary-ink">{i + 1}</span>
                          <div><div className="font-medium text-ink">{x.t}</div><div className="text-muted">{x.d}</div></div>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="flex gap-3 text-[12px] text-muted">
                    <span className="flex items-center gap-1"><Clock className="size-3.5" /><span className="num">{hours}</span> س/أسبوع</span>
                    <span>·</span><span>{mode}</span><span>·</span><span className="num">{types.length}</span> أنواع مشاريع
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="sticky bottom-0 border-t border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4">
          {step > 0 ? <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowRight className="size-4" /> السابق</Button> : <Link href={cloudEnabled ? "/login" : "/student"} className="text-[13px] text-muted hover:text-ink">لديك حساب؟ تسجيل الدخول</Link>}
          {step < STEPS.length - 1
            ? <Button size="lg" onClick={() => setStep(step + 1)} disabled={!canNext}>التالي <ArrowLeft className="size-4" /></Button>
            : <Button size="lg" href={cloudEnabled ? "/login?mode=up&next=/student" : "/student"}>{cloudEnabled ? "أنشئ حسابك واحفظ خطتك" : diagnostic ? "ابدأ الاختبار التشخيصي" : "ادخل لوحتك"} <ArrowLeft className="size-4" /></Button>}
        </div>
      </footer>
    </div>
  );
}

const INPUT = "mt-1.5 h-12 w-full rounded-xl border border-line bg-surface px-4 text-[15px] text-ink placeholder:text-faint focus:border-primary focus:outline-none";

function Section({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-ink md:text-3xl">{title}</h1>
      <p className="mt-2 text-muted">{sub}</p>
      <div className="mt-8">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="text-[14px] font-medium text-ink">{label}</span>{children}</label>;
}

function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on}
      className={cn("relative rounded-3xl border bg-surface p-5 text-right transition hover:-translate-y-0.5",
        on ? "border-primary shadow-[0_0_0_4px_var(--primary-soft)]" : "border-line hover:border-line-strong")}>
      {on && <span className="absolute left-4 top-4 grid size-6 place-items-center rounded-full bg-primary text-white dark:text-[#0a0e23]"><Check className="size-3.5" /></span>}
      {children}
    </button>
  );
}
