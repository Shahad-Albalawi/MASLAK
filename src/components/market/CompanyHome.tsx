"use client";
// A signed-in company's real dashboard: its projects, how many students applied, and open / close.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FilePlus2, Inbox, Loader2, Users } from "lucide-react";
import { Badge, Button, Card, CardHeader, PageHeader, Stat } from "@/components/ui";
import { useAuth } from "@/components/account";
import { authError, supabase } from "@/lib/cloud/supabase";
import type { Project } from "@/lib/market";
import { formatDate, sar } from "@/lib/utils";

type Row = Project & { applications: { status: string }[] };

export default function CompanyHome() {
  const { session, profile } = useAuth();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const sb = supabase();
    if (!sb || !session) return;
    const { data, error } = await sb.from("projects").select("*, applications(status)").eq("company_id", session.user.id).order("created_at", { ascending: false });
    if (error) setError(authError(error.message));
    setRows((data ?? []) as Row[]);
  }, [session]);
  useEffect(() => { const t = window.setTimeout(load, 0); return () => window.clearTimeout(t); }, [load]);

  async function toggle(p: Row) {
    const { error } = await supabase()!.from("projects").update({ status: p.status === "open" ? "closed" : "open" }).eq("id", p.id);
    if (error) return setError(authError(error.message));
    load();
  }

  const all = rows ?? [];
  const waiting = all.reduce((a, p) => a + p.applications.filter((x) => x.status === "pending").length, 0);
  const accepted = all.reduce((a, p) => a + p.applications.filter((x) => x.status === "accepted").length, 0);

  return (
    <div>
      <PageHeader eyebrow={profile?.org || "شركتك"} title="لوحة الشركة" subtitle="مشاريعك المنشورة، ومن تقدّم لها، وقراراتك."
        actions={<Button href="/company/post"><FilePlus2 className="size-4" /> انشر مشروعًا</Button>} />
      {error && <p role="alert" className="mb-4 rounded-xl bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="مشاريع مفتوحة" value={all.filter((p) => p.status === "open").length} icon={<FilePlus2 className="size-4" />} />
        <Stat label="طلبات بانتظار ردّك" value={waiting} icon={<Inbox className="size-4" />} />
        <Stat label="طلاب قبلتهم" value={accepted} tone="evidence" icon={<Users className="size-4" />} />
      </div>

      <Card className="mt-6">
        <CardHeader title="مشاريعك" />
        {rows === null ? (
          <p className="flex items-center gap-2 px-5 pb-5 text-[14px] text-muted"><Loader2 className="size-4 animate-spin" /> جارٍ التحميل…</p>
        ) : all.length === 0 ? (
          <div className="px-5 pb-6 text-center">
            <p className="text-[14px] text-muted">لم تنشر أي مشروع بعد. اكتب ما تحتاجه، ويصل لطلاب مهاراتهم مثبتة.</p>
            <Button href="/company/post" className="mt-3"><FilePlus2 className="size-4" /> انشر أول مشروع</Button>
          </div>
        ) : (
          <div className="divide-y divide-line px-5 pb-2">
            {all.map((p) => {
              const pending = p.applications.filter((x) => x.status === "pending").length;
              return (
                <div key={p.id} className="flex flex-wrap items-center gap-3 py-4">
                  <div className="min-w-[12rem] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`/company/projects/${p.id}`} className="font-semibold text-ink hover:text-primary">{p.title}</Link>
                      <Badge tone={p.status === "open" ? "evidence" : "neutral"}>{p.status === "open" ? "مفتوح" : "مغلق"}</Badge>
                    </div>
                    <div className="text-[12px] text-muted">{formatDate(p.created_at.slice(0, 10))} · <span className="num">{sar(p.budget)}</span> · <span className="num">{p.weeks}</span> أسابيع · {p.mode}</div>
                  </div>
                  <Link href={`/company/projects/${p.id}`} className="text-[13px] text-muted hover:text-primary">
                    <span className="num font-semibold text-ink">{p.applications.length}</span> متقدّم{pending > 0 && <> · <span className="num font-semibold text-warn">{pending}</span> جديد</>}
                  </Link>
                  <Button size="sm" variant="secondary" onClick={() => toggle(p)}>{p.status === "open" ? "إغلاق" : "إعادة فتح"}</Button>
                  <Button size="sm" href={`/company/projects/${p.id}`}>المتقدمون</Button>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
