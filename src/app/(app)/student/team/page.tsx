import { ShieldAlert, UserCog, CheckCircle2, Sparkles, Info } from "lucide-react";
import { Card, CardHeader, Badge, Button, PageHeader, Avatar, StrengthBadge, Fold } from "@/components/ui";
import { PROJECTS, SKILLS, type SkillId } from "@/lib/data";
import { formTeam, levelsOf, strengthsOf, RANK_WEIGHTS } from "@/lib/scoring";
import { cn, sar, pc } from "@/lib/utils";
import { RoleGate } from "@/components/account";
import MyProjects from "@/components/me/MyProjects";

function DemoTeamPage() {
  const p = PROJECTS.find((x) => x.id === "sales-dashboard")!;
  const team = formTeam(p);
  const members = team.filter((t) => t.pick).map((t) => ({ ...t, lv: levelsOf(t.pick!.student), st: strengthsOf(t.pick!.student) }));

  // Coverage: for each skill the project needs, the best level in the team vs the highest target.
  const skillIds = [...new Set(p.roles.flatMap((r) => r.requirements.map((q) => q.skill)))] as SkillId[];
  const coverage = skillIds.map((s) => {
    const target = Math.max(...p.roles.flatMap((r) => r.requirements.filter((q) => q.skill === s).map((q) => q.target)));
    const best = Math.max(0, ...members.map((m) => m.lv[s] ?? 0));
    const owner = members.find((m) => (m.lv[s] ?? 0) === best);
    return { s, target, best, owner, covered: best >= target };
  });

  // Risks are derived from the data, not written by hand.
  const risks: { t: string; d: string }[] = [
    { t: `مخاطر المشروع ${p.risk}`, d: p.riskNote },
    ...coverage.filter((c) => !c.covered).map((c) => ({ t: `${SKILLS[c.s].name} دون المستهدف في الفريق`, d: `أعلى مستوى ${pc(c.best)} والمستهدف ${pc(c.target)}.` })),
    ...members.filter((m) => m.pick!.student.onTime < 90).map((m) => ({ t: `التزام المواعيد لدى ${m.pick!.student.name}`, d: `${pc(m.pick!.student.onTime)} في المشاريع السابقة.` })),
    ...members.flatMap((m) => m.role.requirements.filter((q) => q.min && m.st[q.skill] === "محدودة").map((q) => ({ t: `أدلة محدودة: ${SKILLS[q.skill].name} لدى ${m.pick!.student.name}`, d: "المستوى مبني على عدد قليل من الأدلة." }))),
  ];
  const needsMentor = p.risk !== "منخفضة" || risks.length > 2;
  const teamPay = members.reduce((a, m) => a + p.budget * m.role.share, 0);

  return (
    <div>
      <PageHeader
        eyebrow={`${p.title} · ${p.company}`}
        title="تكوين الفريق"
        subtitle="اختيار آلي لأفضل توزيع أدوار: يُجرَّب كل توزيع ممكن ويُختار الأعلى مجموعًا، ولا يُسند لطالب أكثر من دور."
        actions={<><Button variant="secondary">اعتذار</Button><Button>قبول الانضمام</Button></>}
      />

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {team.map(({ role, pick, alternatives }) => (
          <Card key={role.id} className={cn("p-5", pick?.student.id === "sara" && "border-primary/50 ring-4 ring-primary-soft")}>
            <div className="flex items-center justify-between">
              <Badge tone="primary">{role.name}</Badge>
              {role.optional && <Badge>اختياري</Badge>}
            </div>
            {pick ? (<>
              <div className="mt-4 flex items-center gap-3">
                <Avatar initials={pick.student.initials} color={pick.student.color} size={44} />
                <div>
                  <div className="font-bold text-ink">{pick.student.name}{pick.student.id === "sara" && <span className="text-primary"> (أنتِ)</span>}</div>
                  <div className="text-[12px] text-muted">{pick.student.projects} مشاريع · تقييم <span className="num">{pick.student.rating}</span></div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-surface-2 py-2"><div className="num font-bold text-ink">{pc(pick.fit.score)}</div><div className="text-[10px] text-muted">توافق الدور</div></div>
                <div className="rounded-xl bg-surface-2 py-2"><div className="num font-bold text-ink">{pc(pick.student.onTime)}</div><div className="text-[10px] text-muted">في الموعد</div></div>
                <div className="rounded-xl bg-surface-2 py-2"><div className="num font-bold text-primary">{pick.rank}</div><div className="text-[10px] text-muted">درجة الترتيب</div></div>
              </div>
              <div className="mt-3 space-y-1.5">
                {role.requirements.map((q) => (
                  <div key={q.skill} className="flex items-center justify-between text-[12px]">
                    <span className="text-muted">{SKILLS[q.skill].name}</span>
                    <span className="num font-semibold text-ink">{pc(levelsOf(pick.student)[q.skill] ?? 0)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 border-t border-line pt-2 text-[12px] text-muted">
                الحصة: <span className="num font-semibold text-earn">{sar(p.budget * role.share)}</span>
                {alternatives.length > 0 && <div className="mt-1">بدلاء: {alternatives.map((a) => a.student.name).join("، ")}</div>}
              </div>
            </>) : <p className="mt-4 text-[13px] text-muted">لا يوجد مرشح مؤهل حاليًا.</p>}
          </Card>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-[12px] text-muted"><Info className="size-3.5" /> درجة الترتيب = توافق الدور × {pc(RANK_WEIGHTS.fit * 100)} + الالتزام بالمواعيد × {pc(RANK_WEIGHTS.reliability * 100)}</p>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Fold className="self-start" title={<>تغطية مهارات المشروع · <span className="num">{coverage.filter((c) => c.covered).length}</span>/<span className="num">{coverage.length}</span> مغطاة</>}>
          <div className="overflow-x-auto p-5">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-right text-[12px] text-faint">
                  <th className="pb-3 font-medium">المهارة</th>
                  {members.map((m) => <th key={m.role.id} className="pb-3 text-center font-medium"><div className="flex flex-col items-center gap-1"><Avatar initials={m.pick!.student.initials} color={m.pick!.student.color} size={26} /><span className="whitespace-nowrap">{m.pick!.student.name.split(" ")[0]}</span></div></th>)}
                  <th className="pb-3 text-center font-medium">المستهدف</th>
                  <th className="pb-3 text-center font-medium">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {coverage.map((c) => (
                  <tr key={c.s} className="border-t border-line">
                    <td className="py-2.5 font-medium text-ink">{SKILLS[c.s].name}</td>
                    {members.map((m) => {
                      const v = m.lv[c.s] ?? 0;
                      const isBest = c.owner === m && v > 0;
                      return (
                        <td key={m.role.id} className="py-2.5 text-center">
                          <span className={cn("num inline-block min-w-11 rounded-lg px-1.5 py-1 text-[12px]",
                            v === 0 ? "text-faint" : isBest ? (c.covered ? "bg-evidence-soft font-bold text-evidence" : "bg-warn-soft font-bold text-warn") : "bg-surface-2 text-ink")}
                            style={v > 0 && !isBest ? { opacity: 0.45 + v / 200 } : undefined}>
                            {v ? `${pc(v)}` : "—"}
                          </span>
                        </td>
                      );
                    })}
                    <td className="num py-2.5 text-center text-muted">{pc(c.target)}</td>
                    <td className="py-2.5 text-center">{c.covered ? <CheckCircle2 className="mx-auto size-4 text-evidence" /> : <ShieldAlert className="mx-auto size-4 text-warn" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Fold>

        <div className="space-y-6">
          <Card>
            <CardHeader icon={<Sparkles className="size-[18px]" />} title="تحليل الفريق" />
            <div className="space-y-4 p-5 text-[13px]">
              <div>
                <div className="mb-1 font-semibold text-ink">نقاط القوة</div>
                <ul className="space-y-1 text-muted">
                  <li>• <span className="num">{coverage.filter((c) => c.covered).length}</span> من <span className="num">{coverage.length}</span> مهارات مغطاة بمستوى مستهدف.</li>
                  <li>• متوسط الالتزام بالمواعيد <span className="num">{pc(Math.round(members.reduce((a, m) => a + m.pick!.student.onTime, 0) / members.length))}</span>.</li>
                  <li>• عمر ويوسف عملا معًا في مشروعين سابقين.</li>
                </ul>
              </div>
              <div>
                <div className="mb-1 font-semibold text-ink">المخاطر</div>
                <ul className="space-y-2">
                  {risks.map((r) => (
                    <li key={r.t} className="flex gap-2"><ShieldAlert className="mt-0.5 size-4 shrink-0 text-warn" /><span><span className="font-medium text-ink">{r.t}</span> <span className="text-muted">— {r.d}</span></span></li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-surface-2 p-3">
                <div className="mb-1 font-semibold text-ink">توزيع العمل المقترح</div>
                <p className="text-muted">سارة تبدأ بتوحيد بيانات الفروع (الأسبوع 1)، يوسف يبني نموذج الاستعلامات والمؤشرات، عمر يبني اللوحة من الأسبوع 2، ولينا تراجع تجربة اللوحة قبل التسليم.</p>
              </div>
            </div>
          </Card>
          <Card className={cn("flex items-start gap-3 p-5", needsMentor && "border-primary/30 bg-primary-soft/40")}>
            <UserCog className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <div className="font-semibold text-ink">{needsMentor ? "يُنصح بمرشد مراجِع" : "لا حاجة لمرشد"}</div>
              <p className="mt-1 text-[13px] text-muted">{needsMentor ? "لأن مخاطر المشروع ليست منخفضة. المرشد المقترح: م. خالد الدوسري (4 ساعات مراجعة ضمن رسوم المنصة)." : "مخاطر منخفضة وتغطية كاملة."}</p>
              <div className="mt-2 flex items-center gap-2 text-[12px] text-muted">قوة أدلتك في دورك: {(["pandas", "python"] as const).map((s) => <span key={s} className="flex items-center gap-1">{SKILLS[s].name} <StrengthBadge strength={strengthsOf(members.find((m) => m.pick!.student.id === "sara")!.pick!.student)[s]!} /></span>)}</div>
            </div>
          </Card>
          <Card className="p-5 text-[13px]">
            <div className="flex justify-between"><span className="text-muted">إجمالي حصص الفريق</span><span className="num font-bold text-earn">{sar(teamPay)}</span></div>
            <div className="mt-1 flex justify-between"><span className="text-muted">ميزانية المشروع</span><span className="num text-ink">{sar(p.budget)}</span></div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return <RoleGate role="student" demo={<DemoTeamPage />}><MyProjects view="team" /></RoleGate>;
}
