"use client";

import { useState } from "react";
import { Play, CheckCircle2, CircleAlert } from "lucide-react";
import { Card, CardHeader, Badge, Button, Avatar } from "@/components/ui";
import { SKILLS, PROJECTS } from "@/lib/data";
import { TRACKS, histogram } from "@/lib/synthetic";
import { formTeam, rankCandidates } from "@/lib/scoring";
import { cn, sar, pc } from "@/lib/utils";

const MIN = 50;

export function DistributionPanel() {
  const [track, setTrack] = useState(TRACKS[1].id);
  const tr = TRACKS.find((t) => t.id === track)!;
  return (
    <Card>
      <CardHeader title="توزيع المهارات" subtitle="المستوى المرجّح لكل مهارة عبر الطلاب الاصطناعيين · الخط = الحد الأدنى للمشاريع (⁦50%⁩)" />
      <div className="flex flex-wrap gap-1.5 px-5 pt-4">
        {TRACKS.map((t) => (
          <button key={t.id} onClick={() => setTrack(t.id)}
            className={cn("rounded-full border px-3 py-1 text-[12px]", track === t.id ? "border-primary bg-primary text-white dark:text-[#0a0e23]" : "border-line text-muted hover:text-ink")}>{t.name}</button>
        ))}
      </div>
      <div className="grid gap-5 p-5 sm:grid-cols-2 xl:grid-cols-3">
        {tr.skills.map((s) => {
          const h = histogram(s, track);
          const max = Math.max(...h.buckets.map((b) => b.count), 1);
          const below = h.buckets.filter((b) => b.from < MIN).reduce((a, b) => a + b.count, 0);
          return (
            <div key={s} className="rounded-2xl border border-line p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-ink">{SKILLS[s].name}</span>
                <span className="text-[12px] text-muted">المتوسط <span className="num font-bold text-ink">{pc(h.mean)}</span></span>
              </div>
              {/* 0 → 100 reads right-to-left like the rest of the UI */}
              <div className="relative mt-3 flex h-24 items-end gap-1" role="img" aria-label={`توزيع ${SKILLS[s].name}: ${h.buckets.map((b) => `${b.from}-${b.from + 9}: ${b.count}`).join("، ")}`}>
                {h.buckets.map((b) => (
                  <div key={b.from} className="flex-1" title={`${b.from}–${pc(b.from + 9)}: ${b.count} طالبًا`}>
                    <div className={cn("w-full rounded-t-md", b.from < MIN ? "bg-warn/60" : "bg-primary")} style={{ height: `${(b.count / max) * 88}px` }} />
                  </div>
                ))}
                <span className="absolute inset-y-0 w-px border-r-2 border-dashed border-ink/40" style={{ insetInlineStart: "50%" }} />
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-faint"><span className="num">0</span><span className="num">50</span><span className="num">100</span></div>
              <div className="mt-2 text-[12px] text-muted"><span className="num font-semibold text-warn">{pc(Math.round((below / Math.max(h.n, 1)) * 100))}</span> تحت الحد الأدنى · <span className="num">{h.n}</span> طالبًا</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function MatchRunner() {
  const [pid, setPid] = useState(PROJECTS[0].id);
  const [ran, setRan] = useState(false);
  const p = PROJECTS.find((x) => x.id === pid)!;
  const team = formTeam(p);
  const unfilled = team.filter((t) => !t.pick);

  return (
    <Card>
      <CardHeader title="محاكاة المطابقة" subtitle="شغّلوا محرك المطابقة على أي مشروع وراجعوا النتيجة قبل إرسالها للشركة" />
      <div className="flex flex-wrap items-center gap-2 p-5 pb-0">
        <select value={pid} onChange={(e) => { setPid(e.target.value); setRan(false); }} aria-label="المشروع"
          className="h-10 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-[14px] text-ink focus:border-primary focus:outline-none">
          {PROJECTS.map((x) => <option key={x.id} value={x.id}>{x.title} — {x.company}</option>)}
        </select>
        <Button onClick={() => setRan(true)}><Play className="size-4 -scale-x-100" /> تشغيل</Button>
      </div>
      <div className="p-5">
        {!ran ? <p className="text-[13px] text-muted">اختاروا مشروعًا واضغطوا «تشغيل».</p> : (
          <div className="rise space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-[13px]">
              {unfilled.length === 0 ? <Badge tone="evidence"><CheckCircle2 className="size-3.5" /> كل الأدوار لها مرشح مؤهل</Badge>
                : <Badge tone="warn"><CircleAlert className="size-3.5" /> {unfilled.length} {unfilled.length === 1 ? "دور" : "أدوار"} بلا مرشح مؤهل</Badge>}
              <span className="text-muted">الميزانية <span className="num text-ink">{sar(p.budget)}</span></span>
            </div>
            {team.map(({ role, pick }) => {
              const pool = rankCandidates(role);
              const eligible = pool.filter((c) => c.fit.eligible).length;
              return (
                <div key={role.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3">
                  <div className="min-w-40 flex-1">
                    <div className="text-[14px] font-semibold text-ink">{role.name}{role.optional && <span className="text-[12px] font-normal text-muted"> · اختياري</span>}</div>
                    <div className="text-[12px] text-muted"><span className="num">{eligible}</span> مؤهلون من <span className="num">{pool.length}</span> ظهروا في البحث</div>
                  </div>
                  {pick ? (
                    <div className="flex items-center gap-2">
                      <Avatar initials={pick.student.initials} color={pick.student.color} size={28} />
                      <span className="text-[13px] font-medium text-ink">{pick.student.name}</span>
                      <Badge tone="primary"><span className="num">{pc(pick.fit.score)}</span></Badge>
                    </div>
                  ) : <Badge tone="warn">لا يوجد — يُقترح نشر الدور لطلاب مسارات أخرى</Badge>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
