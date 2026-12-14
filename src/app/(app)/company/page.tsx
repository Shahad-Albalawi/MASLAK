import Link from "next/link";
import { FilePlus2, Users, Clock, Star, Wallet, ArrowLeft } from "lucide-react";
import { Card, CardHeader, Badge, Button, PageHeader, Progress, Avatar, Stat } from "@/components/ui";
import { PROJECTS } from "@/lib/data";
import { formTeam } from "@/lib/scoring";
import { sar, pc } from "@/lib/utils";
import { RoleGate } from "@/components/account";
import CompanyHome from "@/components/market/CompanyHome";

const MY_PROJECTS = [
  { id: "sales-dashboard", status: "قيد التنفيذ", progress: 55, stage: "المرحلة 2 من 3 · تسليم 30 سبتمبر" },
  { id: "inventory", title: "تحليل حركة المخزون", status: "مسودة", progress: 0, stage: "بانتظار النشر" },
];

function DemoDashboard() {
  const p = PROJECTS.find((x) => x.id === "sales-dashboard")!;
  const team = formTeam(p).filter((t) => t.pick);
  return (
    <div>
      <PageHeader eyebrow="نخلة للتجزئة" title="لوحة الشركة" subtitle="مشاريعك، الفرق المرشحة، وجودة التسليمات في مكان واحد."
        actions={<Button href="/company/post"><FilePlus2 className="size-4" /> انشر مشروعًا</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="مشاريع نشطة" value="1" icon={<Clock className="size-4" />} sub="ومسودة واحدة" />
        <Stat label="مشاريع مكتملة" value="2" icon={<Star className="size-4" />} sub="متوسط تقييمكم للفرق 4.6" />
        <Stat label="طلاب عملوا معكم" value="7" icon={<Users className="size-4" />} sub="3 منهم في أكثر من مشروع" />
        <Stat label="إجمالي الإنفاق" value={sar(9800)} tone="earn" icon={<Wallet className="size-4" />} sub={<>منها {sar(3500)} محجوزة</>} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="مشاريعك" />
          <div className="divide-y divide-line px-5 pb-2">
            {MY_PROJECTS.map((m) => {
              const proj = PROJECTS.find((x) => x.id === m.id);
              return (
                <div key={m.id} className="flex flex-wrap items-center gap-4 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><span className="font-semibold text-ink">{proj?.title ?? m.title}</span><Badge tone={m.status === "قيد التنفيذ" ? "primary" : "neutral"}>{m.status}</Badge></div>
                    <div className="text-[12px] text-muted">{m.stage}</div>
                  </div>
                  {m.progress > 0 && <div className="w-40"><Progress value={m.progress} /></div>}
                  {proj ? <Button href="/company/review" size="sm" variant="secondary">مراجعة التسليم</Button> : <Button href="/company/post" size="sm" variant="secondary">إكمال المسودة</Button>}
                </div>
              );
            })}
          </div>
        </Card>
        <Card>
          <CardHeader title="فريق «لوحة المبيعات»" action={<Link href="/company/matches" className="text-[13px] font-medium text-primary hover:underline">لماذا هذا الفريق؟</Link>} />
          <div className="space-y-3 p-5">
            {team.map((t) => (
              <div key={t.role.id} className="flex items-center gap-3">
                <Avatar initials={t.pick!.student.initials} color={t.pick!.student.color} />
                <div className="flex-1"><div className="text-[14px] font-medium text-ink">{t.pick!.student.name}</div><div className="text-[12px] text-muted">{t.role.name}</div></div>
                <span className="num text-[13px] font-bold text-ink">{pc(t.pick!.fit.score)}</span>
              </div>
            ))}
            <Link href="/company/matches" className="flex items-center gap-1 pt-1 text-[13px] font-medium text-primary">نتائج المطابقة الكاملة <ArrowLeft className="size-3.5" /></Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function CompanyDashboard() {
  return <RoleGate role="company" demo={<DemoDashboard />}><CompanyHome /></RoleGate>;
}
