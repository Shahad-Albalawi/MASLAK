import Link from "next/link";
import { TrendingUp, TrendingDown, Compass, History, ArrowLeft, CircleAlert, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, Badge, Ring, PageHeader, StrengthBadge, PreliminaryBadge, Progress, Button, Fold } from "@/components/ui";
import { LineChart } from "@/components/charts";
import { TwinRadar } from "./readiness-radar";
import { skills, readiness, matches, HISTORY, PREV_LEVELS, recentEvidence } from "@/lib/sara";
import { TYPE_SHORT } from "@/lib/scoring";
import { formatDate, pc } from "@/lib/utils";
import { RoleGate } from "@/components/account";
import MyReadiness from "@/components/me/MyReadiness";

function DemoTwinPage() {
  const deltas = skills.map((s) => ({ ...s, d: s.level - PREV_LEVELS[s.id] }));
  const strong = [...skills].sort((a, b) => b.level - a.level).slice(0, 3);
  const gaps = readiness.rows.filter((r) => !r.met).sort((a, b) => Number(b.critical) - Number(a.critical) || a.ratio - b.ratio).slice(0, 3);
  const projectReady = matches.filter((m) => m.best.fit.eligible).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="مؤشر الجاهزية"
        subtitle={<>صورة حيّة لمهاراتك تُبنى من الأدلة فقط، وتتحدّث بعد كل تقييم. آخر تحديث: {formatDate(recentEvidence[0].date)}.</>}
        actions={<Button href="/student/simulate" variant="secondary">جرّبي «ماذا لو؟» <ArrowLeft className="size-4" /></Button>}
      />

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Card className="p-5 md:p-6">
          <TwinRadar axes={skills.map((s) => s.name)} now={skills.map((s) => s.level)} prev={skills.map((s) => PREV_LEVELS[s.id])} independent={skills.map((s) => s.independent?.score ?? null)} />
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col items-center text-center">
                <Ring value={readiness.score} size={104} stroke={9} />
                <div className="mt-3 text-[14px] font-semibold text-ink">الجاهزية للمسار</div>
                <div className="text-[12px] text-muted">مطابقة مع متطلبات «محلل بيانات مبتدئ»</div>
              </div>
              <div className="flex flex-col items-center text-center">
                <Ring value={Math.round((projectReady / matches.length) * 100)} size={104} stroke={9} tone="evidence" label={<span dir="ltr"><span className="num">{projectReady}</span><span className="text-[13px] text-muted">/{matches.length}</span></span>} />
                <div className="mt-3 text-[14px] font-semibold text-ink">الجاهزية للمشاريع</div>
                <div className="text-[12px] text-muted">مشاريع مفتوحة تحققين شروط أحد أدوارها</div>
              </div>
            </div>
            <div className="mt-5 space-y-2 border-t border-line pt-4">
              <div className="text-[12px] font-medium text-faint">الشروط الأساسية للمسار</div>
              {readiness.rows.filter((r) => r.critical).map((r) => (
                <div key={r.skill} className="flex items-center justify-between text-[13px]">
                  <span className="flex items-center gap-2 text-ink">{r.belowMin ? <CircleAlert className="size-4 text-warn" /> : <CheckCircle2 className="size-4 text-evidence" />}{r.name}</span>
                  <span className="text-muted"><span className="num font-semibold text-ink">{pc(r.level)}</span> · الحد الأدنى <span className="num">{pc(r.min)}</span></span>
                </div>
              ))}
              <p className="pt-1 text-[11px] text-muted">مهارة قوية لا تعوّض مهارة أساسية تحت حدّها الأدنى.</p>
            </div>
          </Card>

          <Card>
            <CardHeader title="المهارات" subtitle="اضغطي على أي مهارة لرؤية أدلتها" />
            <div className="divide-y divide-line px-5 pb-2">
              {deltas.map((s) => (
                <Link key={s.id} href={`/student/profile?skill=${s.id}`} className="flex items-center gap-3 py-3 hover:opacity-80">
                  <div className="w-28 shrink-0 font-medium text-ink">{s.name}</div>
                  <div className="flex-1"><Progress value={s.level} /></div>
                  <span className="num w-10 text-left font-bold text-ink">{pc(s.level)}</span>
                  <span className={`num w-8 text-left text-[12px] font-semibold ${s.d > 0 ? "text-evidence" : "text-faint"}`}>{s.d > 0 ? `+${s.d}` : "—"}</span>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader icon={<TrendingUp className="size-[18px]" />} title="نقاط القوة" />
          <div className="space-y-3 p-5">
            {strong.map((s) => (
              <div key={s.id} className="flex items-center justify-between">
                <span className="font-medium text-ink">{s.name}</span>
                <span className="flex items-center gap-2"><StrengthBadge strength={s.strength} /><span className="num font-bold text-ink">{pc(s.level)}</span></span>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader icon={<TrendingDown className="size-[18px]" />} title="الفجوات عن متطلبات المسار" />
          <div className="space-y-3 p-5">
            {gaps.map((g) => (
              <div key={g.skill}>
                <div className="mb-1 flex items-center justify-between text-[13px]">
                  <span className="flex items-center gap-2 font-medium text-ink">{g.name}{g.critical && <Badge tone={g.belowMin ? "warn" : "neutral"}>أساسية</Badge>}</span>
                  <span className="text-muted"><span className="num font-semibold text-ink">{pc(g.level)}</span> من <span className="num">{pc(g.target)}</span></span>
                </div>
                <Progress value={g.level} marker={g.target} tone={g.belowMin ? "warn" : "primary"} />
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <CardHeader icon={<Compass className="size-[18px]" />} title="أنسب المشاريع لكِ الآن" />
          <div className="space-y-3 p-5">
            {matches.filter((m) => m.best.fit.eligible).map((m) => (
              <Link key={m.project.id} href={`/student/market/${m.project.id}`} className="flex items-center justify-between rounded-xl border border-line p-3 hover:border-primary/40">
                <div>
                  <div className="text-[14px] font-medium text-ink">{m.project.title}</div>
                  <div className="text-[12px] text-muted">{m.best.role.name}</div>
                </div>
                <Badge tone="evidence"><span className="num">{pc(m.best.fit.score)}</span></Badge>
              </Link>
            ))}
          </div>
        </Card>
      </div>

      <Fold title={<><History className="size-4 text-primary" /> كيف تغيّر مؤشرك؟ النمو وآخر الأدلة</>}>
        <div className="space-y-6 p-5">
        <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
          <Card>
            <CardHeader icon={<TrendingUp className="size-[18px]" />} title="النمو خلال 6 أشهر" subtitle="الجاهزية للمسار ومتوسط المهارات" />
            <div className="flex gap-4 px-5 pt-3 text-[12px] text-muted">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-primary" /> الجاهزية للمسار</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-evidence" /> متوسط المهارات</span>
            </div>
            <div className="p-4">
              <LineChart labels={HISTORY.labels} series={[
                { label: "الجاهزية", values: HISTORY.readiness, color: "var(--primary)" },
                { label: "متوسط المهارات", values: HISTORY.avgSkill, color: "var(--evidence)" },
              ]} />
            </div>
          </Card>
          <Card>
            <CardHeader icon={<History className="size-[18px]" />} title="الأدلة التي غيّرت مؤشرك" subtitle="آخر 30 يومًا" />
            <div className="relative space-y-4 p-5 before:absolute before:bottom-6 before:right-[27px] before:top-6 before:w-px before:bg-line">
              {recentEvidence.slice(0, 6).map((e) => (
                <div key={e.id} className="relative flex gap-3">
                  <span className="z-10 mt-1.5 size-3 shrink-0 rounded-full border-2 border-primary bg-surface" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium text-ink">{e.title}</div>
                    <div className="text-[11px] text-muted">{formatDate(e.date, false)} · {TYPE_SHORT[e.type]} · {skills.find((s) => s.id === e.skill)?.name} · {e.condition === "independent" ? "مستقل" : "بمساعدة"}</div>
                  </div>
                  <span className="num text-[13px] font-bold text-ink">{e.score}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-wrap gap-2">
          {skills.filter((s) => s.preliminary).map((s) => (
            <span key={s.id} className="flex items-center gap-2 text-[12px] text-muted"><PreliminaryBadge /> {s.name}: لا يوجد دليل من مشروع بعد.</span>
          ))}
        </div>
        </div>
      </Fold>
    </div>
  );
}

export default function Page() {
  return <RoleGate role="student" demo={<DemoTwinPage />}><MyReadiness /></RoleGate>;
}
