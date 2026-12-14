import Link from "next/link";
import { Users, Building2, Briefcase, FileCheck2, ShieldAlert, Radio, ArrowLeft, Wallet } from "lucide-react";
import { Card, CardHeader, Badge, PageHeader, Stat, DemoNote } from "@/components/ui";
import { DistributionPanel, MatchRunner } from "./panels";
import { POPULATION, COMPANIES, STATS, AI_LOGS, FLAG_LABEL, ACTIVITY } from "@/lib/synthetic";
import { PLANS } from "@/lib/pricing";
import { PLATFORM_FEE } from "@/lib/data";
import { sar, pc } from "@/lib/utils";

const LIVE = [
  { s: "ريم العنزي", a: "نقطة تحقق: Pandas المتوسط", left: "22 د", events: 1 },
  { s: "حسن الشمري", a: "تحدي JOIN والاستعلامات المجمّعة", left: "51 د", events: 0 },
  { s: "دانة القرني", a: "نقطة تحقق: أساسيات Figma", left: "8 د", events: 0 },
];

export default function AdminDashboard() {
  const strength = (["قوية", "متوسطة", "محدودة"] as const).map((k) => ({ k, n: POPULATION.filter((p) => p.strength === k).length }));
  const openFlags = AI_LOGS.filter((l) => l.flag !== "none" && l.status === "مفتوح");

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="بيئة محاكاة · بيانات اصطناعية" title="لوحة المشرف"
        subtitle="راقبوا توزيع المهارات، شغّلوا المطابقة، وراجعوا ما يحتاج تدخلًا بشريًا قبل تشغيل المنصة ببيانات حقيقية." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="طلاب اصطناعيون" value={STATS.students} icon={<Users className="size-4" />} sub="في 4 مسارات" />
        <Stat label="شركات" value={STATS.companies} icon={<Building2 className="size-4" />} sub="واحدة بانتظار التحقق" />
        <Stat label="مشاريع مفتوحة" value={STATS.openProjects} icon={<Briefcase className="size-4" />} sub="و2 بانتظار المراجعة" />
        <Stat label="أدلة مسجّلة" value={STATS.evidence.toLocaleString("en-US")} tone="evidence" icon={<FileCheck2 className="size-4" />} sub={<>متوسط <span className="num">{Math.round(STATS.evidence / POPULATION.length)}</span> لكل طالب</>} />
        <Stat label="تنبيهات مفتوحة" value={openFlags.length} icon={<ShieldAlert className="size-4" />} sub={<Link href="/admin/ai-logs" className="text-primary hover:underline">راجعوها</Link>} />
      </div>

      <Card>
        <CardHeader icon={<Wallet className="size-[18px]" />} title="إيرادات المنصة — هذا الشهر" subtitle="مصدران: اشتراكات التعلّم، وعمولة المشاريع" />
        <div className="grid gap-4 p-5 md:grid-cols-4">
          {(() => {
            const monthly = ACTIVITY.monthlySubscribers * PLANS.find((p) => p.id === "monthly")!.price;
            const tracks = ACTIVITY.trackPurchases * PLANS.find((p) => p.id === "track")!.price;
            const commission = ACTIVITY.projectVolume * PLATFORM_FEE;
            const total = monthly + tracks + commission;
            const rows = [
              { l: "الاشتراكات الشهرية", v: monthly, s: `${ACTIVITY.monthlySubscribers} مشتركًا`, c: "bg-primary" },
              { l: "شراء المسارات", v: tracks, s: `${ACTIVITY.trackPurchases} عملية شراء`, c: "bg-primary-2" },
              { l: "عمولة المشاريع", v: commission, s: `${pc(PLATFORM_FEE * 100)} من ${sar(ACTIVITY.projectVolume)}`, c: "bg-earn" },
            ];
            return (<>
              <div className="rounded-2xl bg-surface-2 p-4">
                <div className="text-[13px] text-muted">الإجمالي</div>
                <div className="num mt-1 text-2xl font-bold text-earn">{sar(total)}</div>
                <div className="mt-3 flex h-2 overflow-hidden rounded-full">{rows.map((r) => <div key={r.l} className={r.c} style={{ width: `${(r.v / total) * 100}%` }} />)}</div>
              </div>
              {rows.map((r) => (
                <div key={r.l} className="rounded-2xl border border-line p-4">
                  <div className="flex items-center gap-2 text-[13px] text-muted"><span className={`size-2 rounded-full ${r.c}`} />{r.l}</div>
                  <div className="num mt-1 text-xl font-bold text-ink">{sar(r.v)}</div>
                  <div className="text-[12px] text-muted">{r.s} · <span className="num">{pc(Math.round((r.v / total) * 100))}</span></div>
                </div>
              ))}
            </>);
          })()}
        </div>
      </Card>

      <DistributionPanel />

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <MatchRunner />
        <div className="space-y-6">
          <Card>
            <CardHeader title="قوة الأدلة عبر الطلاب" subtitle="كم طالبًا يمكن الوثوق بمستواه الآن" />
            <div className="p-5">
              <div className="flex h-4 overflow-hidden rounded-full">
                {strength.map((x) => (
                  <div key={x.k} style={{ width: `${(x.n / POPULATION.length) * 100}%` }}
                    className={x.k === "قوية" ? "bg-evidence" : x.k === "متوسطة" ? "bg-info" : "bg-warn"} title={`${x.k}: ${x.n}`} />
                ))}
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                {strength.map((x) => (
                  <div key={x.k}>
                    <div className="num text-xl font-bold text-ink">{x.n}</div>
                    <div className="text-[12px] text-muted">أدلة {x.k}</div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[12px] text-muted">القوة من عدد الأدلة وتنوعها ووجود مشروع ونقطة تحقق مستقلة حديثة.</p>
            </div>
          </Card>
          <Card>
            <CardHeader icon={<Radio className="size-[18px]" />} title="تقييمات آمنة جارية الآن" />
            <div className="divide-y divide-line px-5 pb-2">
              {LIVE.map((l) => (
                <div key={l.s} className="flex items-center gap-3 py-3 text-[13px]">
                  <span className="pulse-dot size-2 shrink-0 rounded-full bg-evidence" />
                  <div className="min-w-0 flex-1"><div className="font-medium text-ink">{l.s}</div><div className="truncate text-muted">{l.a}</div></div>
                  {l.events > 0 && <Badge tone="warn">{l.events} تنبيه</Badge>}
                  <span className="num text-muted">{l.left}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader title="الشركات" action={<Link href="/admin/content" className="text-[13px] font-medium text-primary hover:underline">إدارة</Link>} />
          <div className="overflow-x-auto px-5 pb-3">
            <table className="w-full text-[13px]">
              <thead><tr className="border-b border-line text-right text-[12px] text-faint">{["الشركة", "القطاع", "المشاريع", "التقييم", "الحالة"].map((h) => <th key={h} className="py-2 font-medium">{h}</th>)}</tr></thead>
              <tbody>
                {COMPANIES.map((c) => (
                  <tr key={c.name} className="border-b border-line/60">
                    <td className="py-2.5 font-medium text-ink">{c.name}</td><td className="text-muted">{c.sector}</td>
                    <td className="num">{c.projects}</td><td className="num">{c.rating ? c.rating.toFixed(1) : "—"}</td>
                    <td><Badge tone={c.status === "موثّقة" ? "evidence" : "warn"}>{c.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card>
          <CardHeader icon={<ShieldAlert className="size-[18px]" />} title="تنبيهات تحتاج مراجعة" action={<Link href="/admin/ai-logs" className="flex items-center gap-1 text-[13px] font-medium text-primary hover:underline">كل السجلات <ArrowLeft className="size-3.5" /></Link>} />
          <div className="space-y-2 p-5">
            {openFlags.map((l) => (
              <div key={l.id} className="flex items-center gap-3 rounded-xl border border-warn/30 bg-warn-soft/50 p-3 text-[13px]">
                <ShieldAlert className="size-4 shrink-0 text-warn" />
                <div className="min-w-0 flex-1"><div className="font-medium text-ink">{l.student} · {FLAG_LABEL[l.flag]}</div><div className="truncate text-muted">{l.assessment} · {l.time}</div></div>
              </div>
            ))}
            <p className="pt-1 text-[12px] text-muted">التنبيه لا يعني غشًا؛ يعني أن المشرف يراجع الجلسة قبل اعتماد الدليل.</p>
          </div>
        </Card>
      </div>
      <DemoNote>كل الأرقام في هذه اللوحة مولّدة اصطناعيًا بمولّد ثابت البذرة.</DemoNote>
    </div>
  );
}
