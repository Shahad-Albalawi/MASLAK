import { Wallet, Lock, Percent, Landmark, Info } from "lucide-react";
import { Card, CardHeader, Badge, Button, PageHeader, Stat } from "@/components/ui";
import { PAYOUTS, PLATFORM_FEE } from "@/lib/data";
import { earnings } from "@/lib/sara";
import { formatDate, sar, pc } from "@/lib/utils";
import { RoleGate } from "@/components/account";
import MyProjects from "@/components/me/MyProjects";

function DemoEarningsPage() {
  const held = 3500 * 0.25;
  return (
    <div>
      <PageHeader title="الأرباح" subtitle="كل دفعة مرتبطة بمشروع ومرحلة مقبولة، والعمولة معروضة بشفافية." actions={<Button variant="secondary" disabled><Landmark className="size-4" /> سحب إلى الحساب البنكي</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="الصافي المستلم" value={sar(earnings.net)} tone="earn" icon={<Wallet className="size-4" />} sub={<>من <span className="num">{PAYOUTS.length}</span> مشاريع مكتملة</>} />
        <Stat label="محجوز لمشاريع جارية" value={sar(held)} icon={<Lock className="size-4" />} sub="لوحة المبيعات · يُصرف عند قبول المراحل" />
        <Stat label="إجمالي العمولات" value={sar(earnings.fee)} icon={<Percent className="size-4" />} sub={<>عمولة ثابتة <span className="num">{pc(PLATFORM_FEE * 100)}</span> من كل دفعة</>} />
        <Stat label="متوسط تقييم الشركات" value={earnings.avgRating.toFixed(1)} sub="من 5" />
      </div>
      <Card className="mt-6">
        <CardHeader title="سجل الدفعات" />
        <div className="overflow-x-auto p-5">
          <table className="w-full text-[13px]">
            <thead><tr className="border-b border-line text-right text-[12px] text-faint">{["المشروع", "الشركة", "التاريخ", "الإجمالي", "العمولة", "الصافي", "الحالة"].map((h) => <th key={h} className="pb-2 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              <tr className="border-b border-line/70">
                <td className="py-3 font-medium text-ink">لوحة المبيعات</td><td className="text-muted">نخلة للتجزئة</td><td className="text-muted">—</td>
                <td className="num">{sar(held)}</td><td className="num text-muted">{sar(held * PLATFORM_FEE)}</td><td className="num font-semibold text-ink">{sar(held * (1 - PLATFORM_FEE))}</td>
                <td><Badge tone="warn"><Lock className="size-3" /> محجوزة</Badge></td>
              </tr>
              {PAYOUTS.map((p) => (
                <tr key={p.project} className="border-b border-line/70">
                  <td className="py-3 font-medium text-ink">{p.project}</td><td className="text-muted">{p.company}</td><td className="text-muted">{formatDate(p.date)}</td>
                  <td className="num">{sar(p.gross)}</td><td className="num text-muted">{sar(p.gross * PLATFORM_FEE)}</td><td className="num font-semibold text-ink">{sar(p.gross * (1 - PLATFORM_FEE))}</td>
                  <td><Badge tone="evidence">{p.status}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="mt-3 flex items-center gap-1.5 text-[12px] text-muted"><Info className="size-3.5" /> النموذج الأولي لا يتضمن دفعًا حقيقيًا. الأرباح قابلة للسحب بعد قبول المرحلة وانتهاء فترة الاعتراض (3 أيام).</p>
    </div>
  );
}

export default function Page() {
  return <RoleGate role="student" demo={<DemoEarningsPage />}><MyProjects view="earnings" /></RoleGate>;
}
