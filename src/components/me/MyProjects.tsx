"use client";
// «فريقي» and «الأرباح» for a signed-in student: the projects a company accepted her in, and what they pay.
// Payments do not go through Maslak yet, so nothing here pretends money was received.
import Link from "next/link";
import { Briefcase, Info } from "lucide-react";
import { Badge, Button, Card, CardHeader, PageHeader, Stat } from "@/components/ui";
import { sar } from "@/lib/utils";
import { useMine } from "./useMine";

export default function MyProjects({ view }: { view: "team" | "earnings" }) {
  const me = useMine();
  const accepted = (me.apps ?? []).filter((a) => a.status === "accepted");
  const pending = (me.apps ?? []).filter((a) => a.status === "pending").length;
  const share = (a: (typeof accepted)[number]) => {
    const p = a.projects;
    return p ? (p.mode === "فريق" ? null : p.budget) : null; // a team's split is agreed with the company
  };

  return (
    <div className="space-y-6">
      <PageHeader title={view === "team" ? "فريقي" : "الأرباح"}
        subtitle={view === "team" ? "المشاريع التي قبلتك فيها الشركات." : "قيمة المشاريع التي قُبلت فيها، كما نشرتها الشركات."} />
      {view === "earnings" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="مشاريع قُبلت فيها" value={accepted.length} tone="evidence" />
          <Stat label="طلبات قيد المراجعة" value={pending} />
          <Stat label="قيمة المشاريع الفردية" value={sar(accepted.reduce((a, x) => a + (share(x) ?? 0), 0))} tone="earn" />
        </div>
      )}
      {me.apps === null ? <p className="text-[14px] text-muted">جارٍ التحميل…</p> : accepted.length === 0 ? (
        <Card className="p-8 text-center">
          <Briefcase className="mx-auto size-9 text-primary" />
          <p className="mt-3 text-[15px] text-ink">{view === "team" ? "لست في فريق مشروع بعد." : "لا أرباح بعد."}</p>
          <p className="mt-1 text-[14px] text-muted">{pending ? <>عندك <span className="num">{pending}</span> طلبات قيد المراجعة.</> : "قدّم على مشروع من سوق المشاريع، وحين تقبلك الشركة يظهر هنا."}</p>
          <Button href="/student/market" className="mt-4">سوق المشاريع</Button>
        </Card>
      ) : (
        <Card>
          <CardHeader title="مشاريعك" />
          <div className="divide-y divide-line px-5 pb-2">
            {accepted.map((a) => (
              <Link key={a.id} href={`/student/market/live/${a.project_id}`} className="flex flex-wrap items-center gap-3 py-4">
                <div className="min-w-[12rem] flex-1">
                  <div className="font-semibold text-ink">{a.projects?.title}</div>
                  <div className="text-[13px] text-muted">{a.projects?.company_name} · <span className="num">{a.projects?.weeks}</span> أسابيع · {a.projects?.mode}</div>
                  {a.reply && <p className="mt-1 text-[13px] text-muted">ردّ الشركة: <span className="text-ink">{a.reply}</span></p>}
                </div>
                {view === "earnings"
                  ? <span className="num font-bold text-earn">{share(a) !== null ? sar(share(a)!) : `${sar(a.projects?.budget ?? 0)} للفريق`}</span>
                  : <Badge tone="evidence">مقبول</Badge>}
              </Link>
            ))}
          </div>
        </Card>
      )}
      {view === "earnings" && (
        <p className="flex items-start gap-2 text-[13px] text-muted"><Info className="mt-0.5 size-4 shrink-0" /> الدفع لا يمر عبر مسلك في هذه النسخة: تتفق مع الشركة مباشرة على طريقة الاستلام. نعرض هنا قيمة المشروع كما نشرتها الشركة، لا مبالغ مستلمة.</p>
      )}
    </div>
  );
}
