"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { RotateCcw, Sparkles, Unlock, Clock, Info } from "lucide-react";
import { Card, CardHeader, Badge, Ring, Progress, matchTone } from "@/components/ui";
import { PROJECTS, SKILLS, TRACK_SKILLS, type SkillId } from "@/lib/data";
import { trackReadiness, projectMatch, fit, type Levels } from "@/lib/scoring";
import { cn, sar, pc, sg } from "@/lib/utils";

// Rough learning effort per level point, by skill (hours). Shown as an estimate only.
const HOURS_PER_POINT: Partial<Record<SkillId, number>> = { python: 0.6, pandas: 0.5, sql: 0.4, viz: 0.4, powerbi: 0.5, comm: 0.3 };

const PRESETS: { label: string; set: Levels }[] = [
  { label: "ماذا لو رفعت SQL إلى ⁦70%⁩؟", set: { sql: 70 } },
  { label: "ماذا لو تعلمت Power BI (⁦60%⁩)؟", set: { powerbi: 60 } },
  { label: "ماذا لو رفعت Python من 60 إلى 80؟", set: { python: 80 } },
  { label: "SQL 55% + Power BI 55%", set: { sql: 55, powerbi: 55 } },
];

export function Simulator({ base }: { base: Levels }) {
  const [lv, setLv] = useState<Levels>(base);
  const changed = TRACK_SKILLS.filter((s) => (lv[s] ?? 0) !== (base[s] ?? 0));

  const r = useMemo(() => {
    const before = trackReadiness(base), after = trackReadiness(lv);
    const roles = PROJECTS.flatMap((p) => p.roles.map((role) => ({
      project: p, role,
      before: fit(base, role.requirements), after: fit(lv, role.requirements),
    })));
    const unlocked = roles.filter((x) => !x.before.eligible && x.after.eligible);
    const projects = PROJECTS.map((p) => ({ p, b: projectMatch(base, p).best, a: projectMatch(lv, p).best }))
      .filter((x) => x.p.track === "تحليل البيانات");
    const hours = Math.round(TRACK_SKILLS.reduce((a, s) => a + Math.max(0, (lv[s] ?? 0) - (base[s] ?? 0)) * (HOURS_PER_POINT[s] ?? 0.5), 0));
    return { before, after, roles, unlocked, projects, hours,
      eligibleBefore: roles.filter((x) => x.before.eligible).length, eligibleAfter: roles.filter((x) => x.after.eligible).length };
  }, [base, lv]);

  const next = (() => {
    const blocker = r.after.blockers[0];
    if (blocker) return `رفع ${blocker.name} إلى ${pc(blocker.min)} على الأقل (شرط أساسي)`;
    const gap = r.after.rows.filter((x) => !x.met).sort((a, b) => b.weight * (1 - b.ratio) - a.weight * (1 - a.ratio))[0];
    return gap ? `تطوير ${gap.name} — أكبر أثر متبقٍّ على الجاهزية` : "كل متطلبات المسار متحققة";
  })();

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
      <div className="space-y-4">
        <Card className="p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-ink">حرّكي المستويات</h3>
            <button onClick={() => setLv(base)} className="flex items-center gap-1 text-[13px] text-muted hover:text-ink"><RotateCcw className="size-3.5" /> إعادة</button>
          </div>
          <div className="space-y-5">
            {TRACK_SKILLS.map((s) => {
              const v = lv[s] ?? 0, b = base[s] ?? 0;
              return (
                <div key={s}>
                  <div className="mb-1.5 flex items-center justify-between text-[13px]">
                    <span className="font-medium text-ink">{SKILLS[s].name}</span>
                    <span className="num text-muted">{pc(b)} {v !== b && <>← <span className="font-bold text-primary">{pc(v)}</span></>}</span>
                  </div>
                  <input type="range" min={b} max={100} value={v} aria-label={`مستوى ${SKILLS[s].name}`}
                    onChange={(e) => setLv({ ...lv, [s]: Number(e.target.value) })}
                    className="w-full accent-[var(--primary)]" style={{ direction: "rtl" }} />
                </div>
              );
            })}
          </div>
          <p className="mt-4 flex gap-1.5 text-[11px] leading-relaxed text-muted"><Info className="mt-0.5 size-3.5 shrink-0" /> لا يمكن خفض المستوى عن الحالي. النتائج لا تُحفظ في ملفك ولا تراها الشركات.</p>
        </Card>
        <Card className="p-5">
          <div className="mb-3 text-[13px] font-semibold text-ink">أسئلة جاهزة</div>
          <div className="space-y-2">
            {PRESETS.map((p) => (
              <button key={p.label} onClick={() => setLv({ ...base, ...Object.fromEntries(Object.entries(p.set).map(([k, v]) => [k, Math.max(v!, base[k as SkillId] ?? 0)])) })}
                className="w-full rounded-xl border border-line px-3 py-2.5 text-right text-[13px] text-ink transition hover:border-primary/50 hover:bg-primary-soft/50">
                {p.label}
              </button>
            ))}
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card className="relative overflow-hidden p-6">
          <div className="twin-glow pointer-events-none absolute -left-20 -top-28 size-80" />
          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="info"><Sparkles className="size-3.5" /> نتيجة سيناريو</Badge>
              {changed.length === 0 && <span className="text-[13px] text-muted">حرّكي أي مؤشر أو اختاري سؤالًا جاهزًا</span>}
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <div className="flex items-center gap-4">
                <Ring value={r.after.score} size={88} stroke={8} tone={r.after.eligible ? "evidence" : "primary"} />
                <div>
                  <div className="text-[13px] text-muted">الجاهزية للمسار</div>
                  <div className="num text-[15px] font-semibold text-ink">{pc(r.before.score)} ← {pc(r.after.score)}</div>
                  <div className={cn("num text-[12px]", r.after.score > r.before.score ? "text-evidence" : "text-faint")}>{sg(`+${r.after.score - r.before.score}`)} نقطة</div>
                </div>
              </div>
              <div>
                <div className="text-[13px] text-muted">الشروط الأساسية</div>
                <div className="num mt-1 text-2xl font-bold text-ink">{r.after.criticalMet}/{r.after.criticalTotal}</div>
                <div className="text-[12px] text-muted">{r.after.eligible ? "مكتملة" : `ينقص: ${r.after.blockers.map((b) => b.name).join("، ")}`}</div>
              </div>
              <div>
                <div className="text-[13px] text-muted">أدوار مؤهلة لها</div>
                <div className="num mt-1 text-2xl font-bold text-ink">{r.eligibleBefore} ← <span className="text-evidence">{r.eligibleAfter}</span></div>
                <div className="flex items-center gap-1 text-[12px] text-muted"><Clock className="size-3.5" /> ≈ <span className="num">{r.hours}</span> ساعة تعلّم وتدريب (تقدير)</div>
              </div>
            </div>
            <div className="mt-5 rounded-2xl border border-line bg-surface/80 p-4 text-[14px]">
              <span className="text-muted">الخطوة التالية في هذا السيناريو: </span><span className="font-semibold text-ink">{next}</span>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader icon={<Unlock className="size-[18px]" />} title="أدوار تُفتح لكِ" subtitle="أدوار كنتِ غير مؤهلة لها وتصبحين مؤهلة في هذا السيناريو" />
          <div className="p-5">
            {r.unlocked.length === 0 ? (
              <p className="text-[14px] text-muted">لا أدوار جديدة في هذا السيناريو بعد. جرّبي رفع مهارة أساسية ناقصة مثل <span className="ltr">SQL</span>.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {r.unlocked.map((x) => (
                  <Link key={x.project.id + x.role.id} href={`/student/market/${x.project.id}`} className="rise rounded-2xl border border-evidence/30 bg-evidence-soft/50 p-4 transition hover:border-evidence">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-ink">{x.role.name}</span>
                      <Badge tone="evidence"><span className="num">{pc(x.after.score)}</span></Badge>
                    </div>
                    <div className="mt-1 text-[13px] text-muted">{x.project.title} · {x.project.company}</div>
                    <div className="num mt-2 text-[13px] font-semibold text-earn">{sar(x.project.budget * x.role.share)}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="التوافق مع مشاريع تحليل البيانات" subtitle="أنسب دور لكِ في كل مشروع — قبل وبعد" />
          <div className="divide-y divide-line px-5 pb-2">
            {r.projects.map(({ p, b, a }) => (
              <div key={p.id} className="flex items-center gap-4 py-3.5">
                <Ring value={a.fit.score} size={48} stroke={5} tone={matchTone(a.fit.score, a.fit.eligible)} />
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-ink">{p.title}</div>
                  <div className="text-[12px] text-muted">{a.role.name}{!a.fit.eligible && ` · ينقص ${a.fit.blockers.map((x) => x.name).join("، ")}`}</div>
                </div>
                <div className="w-40">
                  <Progress value={a.fit.score} tone={matchTone(a.fit.score, a.fit.eligible)} marker={b.fit.score} />
                </div>
                <div className="num w-24 text-left text-[13px] text-muted">{pc(b.fit.score)} ← <span className="font-bold text-ink">{pc(a.fit.score)}</span></div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
