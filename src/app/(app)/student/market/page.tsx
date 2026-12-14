import Link from "next/link";
import { Users, User, Clock, ShieldAlert } from "lucide-react";
import { Card, Badge, Ring, PageHeader, SkillChip, matchTone } from "@/components/ui";
import { matches } from "@/lib/sara";
import { SKILLS } from "@/lib/data";
import { cn, sar, pc } from "@/lib/utils";
import LiveMarket from "@/components/market/LiveMarket";

const FILTERS = [
  { id: "all", label: "كل المشاريع" },
  { id: "eligible", label: "مؤهلة لها" },
  { id: "data", label: "تحليل البيانات" },
  { id: "team", label: "مشاريع فرق" },
];

export default async function MarketPage({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "all" } = await searchParams;
  const list = matches.filter(({ project: p, best }) =>
    f === "eligible" ? best.fit.eligible : f === "data" ? p.track === "تحليل البيانات" : f === "team" ? p.mode === "فريق" : true);

  return (
    <div>
      <PageHeader
        title="سوق المشاريع"
        subtitle="مشاريع مدفوعة من شركات. التوافق محسوب لأنسب دور لكِ، والشروط الأساسية لا تعوّضها مهارات أخرى."
      />
      <LiveMarket />
      <h2 className="mb-3 text-[15px] font-semibold text-muted">أمثلة توضيحية <span className="text-[12px] font-normal text-faint">· بيانات تجريبية لشرح طريقة التوافق</span></h2>
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((x) => (
          <Link key={x.id} href={`?f=${x.id}`} className={cn("rounded-full border px-3.5 py-1.5 text-[13px] transition",
            f === x.id ? "border-primary bg-primary text-white dark:text-[#0a0e23]" : "border-line bg-surface text-muted hover:text-ink")}>{x.label}</Link>
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {list.map(({ project: p, best }) => {
          const skills = [...new Set(p.roles.flatMap((r) => r.requirements.map((q) => q.skill)))];
          return (
            <Link key={p.id} href={`/student/market/${p.id}`} className="group">
              <Card className="flex h-full flex-col p-5 transition group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-float">
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-lg font-bold text-ink">{p.companyInitial}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] text-muted">{p.company}</div>
                    <h3 className="font-bold leading-snug text-ink">{p.title}</h3>
                  </div>
                  <Ring value={best.fit.score} size={54} stroke={5} tone={matchTone(best.fit.score, best.fit.eligible)} />
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {skills.map((s) => <SkillChip key={s} missing={best.fit.blockers.some((b) => b.skill === s)}>{SKILLS[s].name}</SkillChip>)}
                </div>
                <div className="mt-4 rounded-xl bg-surface-2/70 p-3 text-[12px]">
                  <div className="flex items-center justify-between">
                    <span className="text-muted">أنسب دور لكِ</span>
                    {best.fit.eligible ? <Badge tone="evidence">مؤهلة</Badge> : <Badge tone="warn">غير مؤهلة بعد</Badge>}
                  </div>
                  <div className="mt-0.5 font-semibold text-ink">{best.role.name}</div>
                  {!best.fit.eligible && <div className="mt-1 text-warn">ينقص: {best.fit.blockers.map((b) => `${b.name} (${pc(b.level)} من ${pc(b.min)})`).join("، ")}</div>}
                </div>
                <div className="mt-auto flex items-center justify-between pt-4 text-[13px]">
                  <span className="num text-[16px] font-bold text-earn">{sar(p.budget * best.role.share)}</span>
                  <span className="flex items-center gap-3 text-muted">
                    <span className="flex items-center gap-1">{p.mode === "فريق" ? <Users className="size-3.5" /> : <User className="size-3.5" />}{p.mode}</span>
                    <span className="flex items-center gap-1"><Clock className="size-3.5" /><span className="num">{p.weeks}</span> أسابيع</span>
                    <Badge>{p.difficulty}</Badge>
                  </span>
                </div>
                {p.risk !== "منخفضة" && <div className="mt-3 flex items-center gap-1.5 text-[11px] text-muted"><ShieldAlert className="size-3.5 text-warn" /> مخاطر {p.risk}: {p.riskNote}</div>}
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
