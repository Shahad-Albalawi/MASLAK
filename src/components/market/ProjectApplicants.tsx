"use client";
// The company's view of one of its projects: every application, and accept / decline with a short reply.
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, ExternalLink, Loader2, PartyPopper, X } from "lucide-react";
import { Badge, Button, Card, CardHeader, PageHeader } from "@/components/ui";
import { useAuth } from "@/components/account";
import { authError, supabase } from "@/lib/cloud/supabase";
import { STATUS_AR, type Application, type Project } from "@/lib/market";
import { formatDate, sar } from "@/lib/utils";

export default function ProjectApplicants({ id }: { id: string }) {
  const { session } = useAuth();
  const posted = useSearchParams().get("posted");
  const [project, setProject] = useState<Project | null | undefined>(undefined);
  const [apps, setApps] = useState<Application[]>([]);
  const [reply, setReply] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const sb = supabase();
    if (!sb || !session) return;
    const [p, a] = await Promise.all([
      sb.from("projects").select("*").eq("id", id).eq("company_id", session.user.id).maybeSingle(),
      sb.from("applications").select("*").eq("project_id", id).order("created_at", { ascending: true }),
    ]);
    if (p.error || a.error) setError(authError((p.error ?? a.error)!.message));
    setProject((p.data as Project | null) ?? null);
    setApps((a.data ?? []) as Application[]);
  }, [id, session]);
  useEffect(() => {
    const t = window.setTimeout(load, 0);
    const again = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", again);
    return () => { window.clearTimeout(t); document.removeEventListener("visibilitychange", again); };
  }, [load]);

  async function answer(a: Application, status: "accepted" | "declined") {
    setBusy(a.id); setError(null);
    const { error } = await supabase()!.from("applications").update({ status, reply: (reply[a.id] ?? "").trim().slice(0, 400) }).eq("id", a.id);
    setBusy(null);
    if (error) return setError(authError(error.message));
    load();
  }

  if (project === undefined) return <p className="flex items-center gap-2 text-[14px] text-muted"><Loader2 className="size-4 animate-spin" /> جارٍ التحميل…</p>;
  if (project === null) return <Card className="p-6 text-[14px] text-muted">هذا المشروع غير موجود، أو ليس من مشاريع شركتك. <Link href="/company" className="text-primary hover:underline">لوحة الشركة</Link></Card>;

  const accepted = apps.filter((a) => a.status === "accepted").length;
  return (
    <div>
      <Link href="/company" className="mb-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink"><ArrowRight className="size-4" /> لوحة الشركة</Link>
      <PageHeader title={project.title} subtitle={<><span className="num">{sar(project.budget)}</span> · <span className="num">{project.weeks}</span> أسابيع · {project.mode}{project.mode === "فريق" && <> · <span className="num">{project.seats}</span> طلاب</>} · {project.level}</>} />
      {posted && (
        <p className="mb-5 flex items-center gap-2 rounded-card border border-evidence/30 bg-evidence-soft px-4 py-3 text-[14px] text-ink">
          <PartyPopper className="size-5 text-evidence" /> نُشر المشروع، ويظهر الآن للطلاب في سوق المشاريع.
        </p>
      )}
      {error && <p role="alert" className="mb-4 rounded-xl bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
        <Card>
          <CardHeader title="المتقدمون" subtitle={<><span className="num">{apps.length}</span> طلبات · قبلت <span className="num">{accepted}</span> من <span className="num">{project.seats}</span></>} />
          {apps.length === 0 ? (
            <p className="px-5 pb-6 text-[14px] text-muted">لا طلبات بعد. يظهر هنا كل طالب يتقدّم، مع رسالته وروابط أعماله.</p>
          ) : (
            <div className="divide-y divide-line px-5 pb-2">
              {apps.map((a) => (
                <div key={a.id} className="grid gap-2 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-ink">{a.student_name}</span>
                    {a.student_org && <span className="text-[13px] text-muted">· {a.student_org}</span>}
                    <Badge tone={a.status === "accepted" ? "evidence" : a.status === "declined" ? "neutral" : "warn"}>{STATUS_AR[a.status]}</Badge>
                    <span className="mr-auto text-[12px] text-faint">{formatDate(a.created_at.slice(0, 10), false)}</span>
                  </div>
                  <p className="whitespace-pre-line text-[14px] leading-7 text-ink/90">{a.note}</p>
                  {a.links && (
                    <div className="flex flex-wrap gap-2">
                      {a.links.split(/\s+/).filter(Boolean).map((l) => (
                        <a key={l} href={l} target="_blank" rel="noopener noreferrer nofollow" dir="ltr" className="inline-flex items-center gap-1 rounded-lg bg-surface-2 px-2 py-1 text-[12px] text-primary hover:underline">
                          {l.replace(/^https?:\/\//, "").slice(0, 40)} <ExternalLink className="size-3" />
                        </a>
                      ))}
                    </div>
                  )}
                  {a.contact && <p className="text-[13px] text-muted">للتواصل: <span dir="auto" className="text-ink">{a.contact}</span></p>}
                  {a.status === "pending" ? (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <input value={reply[a.id] ?? ""} onChange={(e) => setReply({ ...reply, [a.id]: e.target.value })} maxLength={400} placeholder="رسالة قصيرة للطالب (اختياري)"
                        className="h-9 min-w-[12rem] flex-1 rounded-xl border border-line bg-surface-2 px-3 text-[14px] text-ink placeholder:text-faint focus:border-primary focus:outline-none" />
                      <Button size="sm" disabled={busy === a.id} onClick={() => answer(a, "accepted")}><Check className="size-4" /> قبول</Button>
                      <Button size="sm" variant="secondary" disabled={busy === a.id} onClick={() => answer(a, "declined")}><X className="size-4" /> اعتذار</Button>
                    </div>
                  ) : a.reply && <p className="text-[13px] text-muted">ردّك: {a.reply}</p>}
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card className="self-start p-5 text-[14px]">
          <div className="font-semibold text-ink">وصف المشروع</div>
          <p className="mt-2 whitespace-pre-line leading-7 text-muted">{project.summary}</p>
          {project.deliverables && <><div className="mt-4 font-semibold text-ink">المخرجات</div><p className="mt-2 whitespace-pre-line leading-7 text-muted">{project.deliverables}</p></>}
          <div className="mt-4 flex flex-wrap gap-1.5">{project.skills.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}</div>
        </Card>
      </div>
    </div>
  );
}
