"use client";
// All evaluation recordings the team uploaded, joined into one report (the supervisor sees everyone's;
// a student sees her own). Numbers only: no video or image was ever recorded.
import { useEffect, useMemo, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Badge, Button, Card, CardHeader } from "@/components/ui";
import { ReportView } from "@/components/EvalResult";
import { useAuth } from "@/components/account";
import { authError, cloudEnabled, supabase } from "@/lib/cloud/supabase";
import { evaluate, fromCsv, joinRuns } from "@/lib/evalReport";
import { formatDate } from "@/lib/utils";

type Run = { id: string; user_id: string; created_at: string; condition: string; device: string; minutes: number; csv: string };

export function EvalRuns() {
  const { ready, session, profile } = useAuth();
  const [runs, setRuns] = useState<Run[] | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pick, setPick] = useState<string>("all");   // condition filter

  useEffect(() => {
    const sb = supabase();
    if (!sb || !session) return;
    let alive = true;
    (async () => {
      const { data, error } = await sb.from("eval_runs").select("id,user_id,created_at,condition,device,minutes,csv").order("created_at", { ascending: false });
      if (!alive) return;
      if (error) return setError(authError(error.message));
      setRuns((data ?? []) as Run[]);
      const ids = [...new Set((data ?? []).map((r) => r.user_id))];
      const { data: ps } = await sb.from("profiles").select("id,name").in("id", ids);
      if (alive) setNames(Object.fromEntries((ps ?? []).map((p) => [p.id, p.name || "—"])));
    })();
    return () => { alive = false; };
  }, [session]);

  const conditions = useMemo(() => [...new Set((runs ?? []).map((r) => r.condition || "بدون وصف"))], [runs]);
  const shown = useMemo(() => (runs ?? []).filter((r) => pick === "all" || (r.condition || "بدون وصف") === pick), [runs, pick]);
  const report = useMemo(() => (shown.length ? evaluate(joinRuns(shown.map((r) => fromCsv(r.csv)))) : null), [shown]);

  if (!cloudEnabled) return <Card className="p-6 text-[14px] text-muted">نتائج التقييم تحتاج الحسابات، وهي غير مفعّلة في هذه النسخة بعد.</Card>;
  if (!ready) return <p className="text-[14px] text-muted">جارٍ التحميل…</p>;
  if (!session) return <Card className="p-6 text-center"><Button href="/login?next=/admin/eval">تسجيل الدخول</Button></Card>;

  function download(r: Run) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([r.csv], { type: "text/csv" }));
    a.download = `eval_log_web_${r.created_at.slice(0, 19).replace(/[-:T]/g, "")}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <div className="grid gap-5">
      {profile?.role !== "supervisor" && <p className="text-[13px] text-muted">تظهر لك تسجيلاتك فقط. المشرف يرى تسجيلات الفريق كلها.</p>}
      {error && <p role="alert" className="rounded-xl bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>}
      {runs === null && !error && <p className="flex items-center gap-2 text-[14px] text-muted"><Loader2 className="size-4 animate-spin" /> جارٍ التحميل…</p>}
      {runs?.length === 0 && (
        <Card className="p-6 text-[14px] text-muted">لا توجد تسجيلات بعد. من غرفة الدراسة: فعّل الكاميرا ثم «وضع التقييم»، وذاكر وأنت تحدد ما تفعله فعلًا، ثم «أرسل للفريق».</Card>
      )}
      {runs && runs.length > 0 && (
        <>
          <div className="flex flex-wrap gap-2">
            {["all", ...conditions].map((c) => (
              <button key={c} onClick={() => setPick(c)}
                className={pick === c ? "rounded-full border border-primary bg-primary px-3.5 py-1.5 text-[13px] text-white dark:text-[#0a0e23]" : "rounded-full border border-line bg-surface px-3.5 py-1.5 text-[13px] text-muted hover:text-ink"}>
                {c === "all" ? "كل الظروف" : c}
              </button>
            ))}
          </div>
          {report && (
            <Card>
              <CardHeader title="النتيجة المجمّعة" subtitle={<><span className="num">{shown.length}</span> تسجيلات من <span className="num">{new Set(shown.map((r) => r.user_id)).size}</span> أشخاص</>} />
              <div className="p-5"><ReportView r={report} /></div>
            </Card>
          )}
          <Card>
            <CardHeader title="التسجيلات" />
            <div className="divide-y divide-line px-5 pb-2">
              {shown.map((r) => (
                <div key={r.id} className="flex flex-wrap items-center gap-3 py-3 text-[13px]">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-ink">{names[r.user_id] ?? "—"} · <span className="num">{r.minutes.toFixed(1)}</span> دقيقة</div>
                    <div className="truncate text-muted">{formatDate(r.created_at.slice(0, 10))} · {r.condition || "بدون وصف"}</div>
                  </div>
                  <Badge>{/mobile|android|iphone/i.test(r.device) ? "جوال" : "حاسب"}</Badge>
                  <Button size="sm" variant="secondary" onClick={() => download(r)}><Download className="size-3.5" /> CSV</Button>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
