"use client";
// One real project for students: the company's description and the application form (or its answer).
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Clock, Loader2, Send, User, Users } from "lucide-react";
import { Badge, Button, Card, PageHeader } from "@/components/ui";
import { useAuth } from "@/components/account";
import { authError, supabase } from "@/lib/cloud/supabase";
import { STATUS_AR, checkApplication, type Application, type Project } from "@/lib/market";
import { formatDate, sar } from "@/lib/utils";

const field = "w-full rounded-xl border border-line bg-surface-2 px-3.5 text-[15px] text-ink placeholder:text-faint focus:border-primary focus:outline-none";

export default function LiveProject({ id }: { id: string }) {
  const { ready, session, profile } = useAuth();
  const [project, setProject] = useState<Project | null | undefined>(undefined);
  const [app, setApp] = useState<Application | null>(null);
  const [form, setForm] = useState({ note: "", links: "", contact: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const sb = supabase();
    if (!sb || !ready) return;
    const { data } = await sb.from("projects").select("*").eq("id", id).maybeSingle();
    setProject((data as Project | null) ?? null);
    if (session) {
      const a = await sb.from("applications").select("*").eq("project_id", id).eq("student_id", session.user.id).maybeSingle();
      setApp((a.data as Application | null) ?? null);
    }
  }, [id, ready, session]);
  useEffect(() => { const t = window.setTimeout(load, 0); return () => window.clearTimeout(t); }, [load]);

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    const r = checkApplication(form);
    if (!r.ok) return setError(r.error);
    setBusy(true); setError(null);
    const { error } = await supabase()!.from("applications").insert({
      ...r.value, project_id: id, student_id: session!.user.id,
      student_name: (profile?.name || session!.user.email?.split("@")[0] || "طالب").slice(0, 40), student_org: (profile?.org ?? "").slice(0, 80),
    });
    setBusy(false);
    if (error) return setError(authError(error.message));
    load();
  }
  async function withdraw() {
    if (!app) return;
    await supabase()!.from("applications").delete().eq("id", app.id);
    setApp(null);
  }

  if (project === undefined) return <p className="flex items-center gap-2 text-[14px] text-muted"><Loader2 className="size-4 animate-spin" /> جارٍ التحميل…</p>;
  if (project === null) return <Card className="p-6 text-[14px] text-muted">هذا المشروع أُغلق أو لم يعد موجودًا. <Link href="/student/market" className="text-primary hover:underline">ارجع لسوق المشاريع</Link></Card>;

  return (
    <div>
      <Link href="/student/market" className="mb-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink"><ArrowRight className="size-4" /> سوق المشاريع</Link>
      <PageHeader eyebrow={<span className="flex items-center gap-1.5"><Building2 className="size-4" />{project.company_name}</span>} title={project.title}
        subtitle={<>نُشر {formatDate(project.created_at.slice(0, 10))}</>} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,360px)]">
        <Card className="p-5 text-[14px]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted">
            <span className="num text-[18px] font-bold text-earn">{sar(project.budget)}</span>
            <span className="flex items-center gap-1"><Clock className="size-4" /><span className="num">{project.weeks}</span> أسابيع</span>
            <span className="flex items-center gap-1">{project.mode === "فريق" ? <Users className="size-4" /> : <User className="size-4" />}{project.mode}{project.mode === "فريق" && <> · <span className="num">{project.seats}</span> طلاب</>}</span>
            <Badge>{project.level}</Badge>
          </div>
          <h2 className="mt-5 font-semibold text-ink">عن المشروع</h2>
          <p className="mt-2 whitespace-pre-line leading-7 text-ink/90">{project.summary}</p>
          {project.deliverables && <><h2 className="mt-5 font-semibold text-ink">المخرجات المتوقعة</h2><p className="mt-2 whitespace-pre-line leading-7 text-ink/90">{project.deliverables}</p></>}
          <h2 className="mt-5 font-semibold text-ink">المهارات المطلوبة</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">{project.skills.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}</div>
        </Card>

        <Card className="self-start p-5">
          {!session ? (
            <div className="text-center">
              <p className="text-[14px] text-ink">سجّل الدخول بحساب طالب لتتقدّم لهذا المشروع.</p>
              <Button href={`/login?next=/student/market/live/${id}`} className="mt-3">تسجيل الدخول</Button>
            </div>
          ) : profile?.role !== "student" ? (
            <p className="text-[14px] text-muted">التقديم على المشاريع لحسابات الطلاب فقط.</p>
          ) : app ? (
            <div className="grid gap-3 text-[14px]">
              <div className="flex items-center gap-2 font-semibold text-ink"><CheckCircle2 className="size-5 text-evidence" /> تقدّمت لهذا المشروع</div>
              <div>الحالة: <Badge tone={app.status === "accepted" ? "evidence" : app.status === "declined" ? "neutral" : "info"}>{STATUS_AR[app.status]}</Badge></div>
              {app.reply && <p className="rounded-xl bg-surface-2 p-3 text-muted">ردّ {project.company_name}: <span className="text-ink">{app.reply}</span></p>}
              {app.status === "accepted" && <p className="text-muted">مبروك! تتواصل معك الشركة عبر ما كتبته في «طريقة التواصل».</p>}
              {app.status === "pending" && <Button variant="secondary" onClick={withdraw}>سحب الطلب</Button>}
            </div>
          ) : project.status !== "open" ? (
            <p className="text-[14px] text-muted">أُغلق التقديم على هذا المشروع.</p>
          ) : (
            <form onSubmit={apply} className="grid gap-3.5">
              <div className="font-semibold text-ink">قدّم على المشروع</div>
              <label className="grid gap-1.5 text-[13px] font-medium text-ink">لماذا أنت مناسب؟
                <textarea className={`${field} min-h-28 py-2.5 leading-7`} maxLength={600} required value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="ما الذي عملته قبل في مهارات هذا المشروع، وكم ساعة تقدر تعطيه أسبوعيًا؟" />
              </label>
              <label className="grid gap-1.5 text-[13px] font-medium text-ink">روابط أعمالك (اختياري)
                <input className={`${field} h-11`} dir="ltr" maxLength={300} value={form.links} onChange={(e) => setForm({ ...form, links: e.target.value })} placeholder="https://github.com/…" />
              </label>
              <label className="grid gap-1.5 text-[13px] font-medium text-ink">طريقة التواصل (اختياري)
                <input className={`${field} h-11`} maxLength={120} value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="بريد أو LinkedIn" />
                <span className="text-[12px] font-normal text-faint">تظهر لهذه الشركة فقط.</span>
              </label>
              {error && <p role="alert" className="rounded-xl bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>}
              <Button type="submit" disabled={busy}>{busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} أرسل الطلب</Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
