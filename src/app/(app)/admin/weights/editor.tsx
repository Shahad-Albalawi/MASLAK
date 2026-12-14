"use client";

import { useState } from "react";
import { RotateCcw, CheckCircle2, CircleAlert, History, Info } from "lucide-react";
import { Card, CardHeader, Badge, Button, PreliminaryBadge } from "@/components/ui";
import { COMPONENT_COLORS } from "@/components/charts";
import { WEIGHTS, TYPE_LABEL, saraSkills, trackReadiness, type WeightSet } from "@/lib/scoring";
import { SARA_EVIDENCE, type EvidenceType } from "@/lib/data";
import { cn, pc } from "@/lib/utils";

const clone = (w: WeightSet): WeightSet => ({ technical: { ...w.technical }, soft: { ...w.soft } });

const HISTORY = [
  { d: "27 سبتمبر 2026", who: "منى السالم", t: "نقل وزن «الاستخدام المسؤول للـ AI» (⁦5%⁩) إلى المشاريع، وجعله مؤشرًا مستقلًا" },
  { d: "27 سبتمبر 2026", who: "منى السالم", t: "فصل المهارات الناعمة: مهام عملية ⁦60%⁩ + مراجعات ⁦40%⁩" },
  { d: "2 سبتمبر 2026", who: "النظام", t: "الأوزان الأولى من وثيقة المنتج" },
];

export function WeightsEditor() {
  const [draft, setDraft] = useState<WeightSet>(clone(WEIGHTS));
  const [approved, setApproved] = useState(false);

  const totals = { technical: sum(draft.technical), soft: sum(draft.soft) };
  const valid = totals.technical === 100 && totals.soft === 100;
  const changed = JSON.stringify(draft) !== JSON.stringify(WEIGHTS);

  const before = saraSkills();
  const after = valid ? saraSkills(undefined, draft) : before;
  const lv = (xs: typeof before) => Object.fromEntries(xs.map((s) => [s.id, s.level]));
  const rB = trackReadiness(lv(before)), rA = trackReadiness(lv(after));

  const set = (kind: keyof WeightSet, t: EvidenceType, v: number) => { setApproved(false); setDraft({ ...draft, [kind]: { ...draft[kind], [t]: v } }); };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
      <div className="space-y-6">
        {(["technical", "soft"] as const).map((kind) => (
          <Card key={kind} className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-ink">{kind === "technical" ? "المهارات التقنية" : "المهارات الناعمة"}</h3>
              <Badge tone={totals[kind] === 100 ? "evidence" : "risk"}>المجموع <span className="num">{pc(totals[kind])}</span></Badge>
            </div>
            <div className="space-y-5">
              {(Object.keys(draft[kind]) as EvidenceType[]).map((t) => (
                <div key={t}>
                  <div className="mb-1.5 flex items-center justify-between text-[13px]">
                    <span className="flex items-center gap-2 text-ink"><span className="size-2.5 rounded-full" style={{ background: COMPONENT_COLORS[t] }} />{TYPE_LABEL[t]}</span>
                    <span className="num font-bold text-ink">{pc(draft[kind][t])}{draft[kind][t] !== WEIGHTS[kind][t] && <span className="mr-1 text-[11px] font-normal text-faint">(كان {pc(WEIGHTS[kind][t])})</span>}</span>
                  </div>
                  <input type="range" min={0} max={70} step={5} value={draft[kind][t]} onChange={(e) => set(kind, t, Number(e.target.value))}
                    aria-label={TYPE_LABEL[t]} className="w-full accent-[var(--primary)]" style={{ direction: "rtl" }} />
                </div>
              ))}
            </div>
          </Card>
        ))}
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setApproved(true)} disabled={!valid || !changed}><CheckCircle2 className="size-4" /> اعتماد الأوزان</Button>
          <Button variant="secondary" onClick={() => { setDraft(clone(WEIGHTS)); setApproved(false); }}><RotateCcw className="size-4" /> إعادة</Button>
          {!valid && <span className="flex items-center gap-1 text-[13px] text-risk"><CircleAlert className="size-4" /> مجموع كل مجموعة يجب أن يكون ⁦100%⁩</span>}
        </div>
        {approved && (
          <div className="rise rounded-2xl border border-evidence/30 bg-evidence-soft/60 p-4 text-[13px]">
            <div className="font-semibold text-evidence">اعتُمدت في بيئة المحاكاة</div>
            <p className="mt-1 text-ink/80">في المنصة الحقيقية: يُسجَّل التغيير في السجل، ويُبلَّغ الطلاب الذين تغيّرت درجاتهم، ولا تُعاد حسابات المشاريع الجارية.</p>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader title="أثر التغيير على طالبة حقيقية الأدلة" subtitle={`سارة الحربي — ${SARA_EVIDENCE.length} دليلًا، محسوبة بالمحرك نفسه`} />
          <div className="divide-y divide-line px-5 pb-2">
            {after.map((s, i) => {
              const d = s.level - before[i].level;
              return (
                <div key={s.id} className="flex items-center gap-3 py-3">
                  <span className="w-28 font-medium text-ink">{s.name}</span>
                  <div className="flex h-2 flex-1 overflow-hidden rounded-full bg-surface-2">
                    {s.components.map((c) => <div key={c.type} style={{ width: `${c.contribution}%`, background: COMPONENT_COLORS[c.type] }} className="h-full" />)}
                  </div>
                  <span className="num w-24 text-left text-[13px] text-muted">{pc(before[i].level)} ← <span className="font-bold text-ink">{pc(s.level)}</span></span>
                  <span className={cn("num w-9 text-left text-[12px] font-semibold", d > 0 ? "text-evidence" : d < 0 ? "text-risk" : "text-faint")}>{d > 0 ? `+${d}` : d < 0 ? `−${-d}` : "—"}</span>
                  <span className="w-20">{s.preliminary && <PreliminaryBadge />}</span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between border-t border-line px-5 py-3 text-[13px]">
            <span className="text-muted">الجاهزية للمسار</span>
            <span className="num text-ink">{pc(rB.score)} ← <span className="font-bold">{pc(rA.score)}</span></span>
          </div>
        </Card>
        <Card className="flex items-start gap-3 p-5">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" />
          <p className="text-[13px] leading-relaxed text-muted">إذا كان وزن نوعٍ ما صفرًا، تُحسب المهارة من الباقي. أما المكوّن الذي لا دليل له عند الطالب فيُعاد توزيع وزنه، وتبقى الدرجة «تقديرًا أوليًا» حتى تغطي الأدلة ⁦60%⁩ من الأوزان على الأقل.</p>
        </Card>
        <Card>
          <CardHeader icon={<History className="size-[18px]" />} title="سجل التغييرات" />
          <div className="space-y-3 p-5">
            {HISTORY.map((h) => (
              <div key={h.t} className="text-[13px]">
                <div className="text-ink">{h.t}</div>
                <div className="text-[12px] text-muted">{h.d} · {h.who}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function sum(o: Partial<Record<EvidenceType, number>>) {
  return Object.values(o).reduce((a, b) => a + (b ?? 0), 0);
}
