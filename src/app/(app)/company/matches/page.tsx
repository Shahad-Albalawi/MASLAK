import Link from "next/link";
import { Sparkles, CheckCircle2, ShieldAlert, Clock, Star, ExternalLink, Info } from "lucide-react";
import { Card, CardHeader, Badge, Button, PageHeader, Avatar, Ring, StrengthBadge, matchTone } from "@/components/ui";
import { PROJECTS, SKILLS } from "@/lib/data";
import { formTeam, rankCandidates, levelsOf, strengthsOf, RANK_WEIGHTS } from "@/lib/scoring";
import { sar, pc } from "@/lib/utils";

export default function MatchesPage() {
  const p = PROJECTS.find((x) => x.id === "sales-dashboard")!;
  const team = formTeam(p);
  const chosen = new Set(team.map((t) => t.pick?.student.id));

  return (
    <div>
      <PageHeader
        eyebrow={`${p.title} · ${sar(p.budget)} · ${p.weeks} أسابيع`}
        title="المطابقة الذكية"
        subtitle="المرشحون مرتبون حسب الشروط الأساسية أولًا، ثم توافق الدور والالتزام بالمواعيد. افتحوا أي ملف لرؤية الأدلة."
      />

      <Card className="relative mb-6 overflow-hidden p-6">
        <div className="twin-glow pointer-events-none absolute -left-24 -top-24 size-80" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2"><Badge tone="primary"><Sparkles className="size-3.5" /> الفريق الموصى به</Badge><span className="text-[13px] text-muted">أعلى مجموع لدرجات الترتيب مع طالب واحد لكل دور</span></div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {team.map(({ role, pick }) => pick && (
              <div key={role.id} className="flex items-center gap-3 rounded-2xl border border-line bg-surface/80 p-3 backdrop-blur">
                <Avatar initials={pick.student.initials} color={pick.student.color} size={40} />
                <div className="min-w-0 flex-1"><div className="truncate font-semibold text-ink">{pick.student.name}</div><div className="truncate text-[12px] text-muted">{role.name}</div></div>
                <Ring value={pick.fit.score} size={44} stroke={4} tone={matchTone(pick.fit.score)} />
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2"><Button>دعوة الفريق</Button><Button variant="secondary" href="/student/team">تحليل الفريق والمخاطر</Button></div>
        </div>
      </Card>

      <div className="space-y-6">
        {p.roles.map((role) => {
          const list = rankCandidates(role).slice(0, 4);
          return (
            <Card key={role.id}>
              <CardHeader title={<>{role.name}{role.optional && <Badge className="mr-2">اختياري</Badge>}</>}
                subtitle={role.requirements.map((q) => `${SKILLS[q.skill].name}: ${q.min ? `${pc(q.min)} على الأقل (أساسي)` : `المستهدف ${pc(q.target)}`}`).join(" · ")} />
              <div className="divide-y divide-line px-5 pb-2">
                {list.map((c) => {
                  const lv = levelsOf(c.student), st = strengthsOf(c.student);
                  const met = c.fit.rows.filter((r) => r.met);
                  const gaps = c.fit.rows.filter((r) => !r.met);
                  return (
                    <div key={c.student.id} className="grid gap-4 py-4 lg:grid-cols-[240px_1fr_200px]">
                      <div className="flex items-center gap-3">
                        <Avatar initials={c.student.initials} color={c.student.color} size={42} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-semibold text-ink">{c.student.name}{chosen.has(c.student.id) && <CheckCircle2 className="size-4 text-evidence" />}</div>
                          <div className="truncate text-[12px] text-muted">{c.student.track}</div>
                          <div className="mt-1 flex items-center gap-3 text-[11px] text-muted">
                            <span className="flex items-center gap-1"><Clock className="size-3" /><span className="num">{pc(c.student.onTime)}</span> في الموعد</span>
                            <span className="flex items-center gap-1"><Star className="size-3" /><span className="num">{c.student.rating}</span></span>
                          </div>
                        </div>
                      </div>
                      <div className="space-y-2 text-[13px]">
                        <div className="flex flex-wrap gap-1.5">
                          {role.requirements.map((q) => (
                            <span key={q.skill} className="flex items-center gap-1.5 rounded-lg border border-line px-2 py-1 text-[12px]">
                              {SKILLS[q.skill].name} <span className="num font-bold text-ink">{pc(lv[q.skill] ?? 0)}</span>
                              {st[q.skill] && <StrengthBadge strength={st[q.skill]!} />}
                            </span>
                          ))}
                        </div>
                        <p className="text-muted">
                          <span className="font-medium text-ink">لماذا؟ </span>
                          {c.fit.eligible
                            ? <>يحقق كل الشروط الأساسية{met.length ? `، ويبلغ المستهدف في ${met.map((m) => m.name).join(" و")}` : ""}.</>
                            : <>غير مؤهل: {c.fit.blockers.map((b) => `${b.name} ${pc(b.level)} أقل من الحد الأدنى ${pc(b.min)}`).join("، ")}.</>}
                          {gaps.length > 0 && c.fit.eligible && <> دون المستهدف في {gaps.map((g) => g.name).join(" و")}.</>}
                        </p>
                        {c.student.onTime < 90 && <p className="flex items-center gap-1 text-[12px] text-warn"><ShieldAlert className="size-3.5" /> التزام المواعيد أقل من ⁦90%⁩</p>}
                      </div>
                      <div className="flex items-center justify-between gap-3 lg:flex-col lg:items-end lg:justify-center">
                        <div className="flex items-center gap-3">
                          <div className="text-left"><div className="text-[11px] text-muted">توافق الدور</div><div className="num text-lg font-bold text-ink">{pc(c.fit.score)}</div></div>
                          <div className="text-left"><div className="text-[11px] text-muted">الترتيب</div><div className="num text-lg font-bold text-primary">{c.rank}</div></div>
                        </div>
                        {c.fit.eligible ? (
                          c.student.id === "sara"
                            ? <Link href="/student/profile?view=public" className="flex items-center gap-1 text-[13px] font-medium text-primary hover:underline">ملف الأدلة <ExternalLink className="size-3.5" /></Link>
                            : <span className="flex items-center gap-1 text-[13px] text-muted">ملف الأدلة <ExternalLink className="size-3.5" /></span>
                        ) : <Badge tone="neutral">غير مؤهل</Badge>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
      <p className="mt-4 flex items-center gap-1.5 text-[12px] text-muted"><Info className="size-3.5" /> الترتيب = توافق الدور × {pc(RANK_WEIGHTS.fit * 100)} + الالتزام بالمواعيد × {pc(RANK_WEIGHTS.reliability * 100)}. بيانات تجريبية.</p>
    </div>
  );
}
