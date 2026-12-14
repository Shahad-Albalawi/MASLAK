"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, ClipboardList, KeyRound, LogOut, Users } from "lucide-react";
import { Button, Card, CardHeader, PageHeader } from "@/components/ui";
import { ROLE_AR, signOut, useAuth } from "@/components/account";
import { authError, refreshProfile, supabase } from "@/lib/cloud/supabase";

const field = "h-11 w-full rounded-xl border border-line bg-surface-2 px-3.5 text-[15px] text-ink focus:border-primary focus:outline-none";

export function AccountPage() {
  const { ready, session, profile } = useAuth();
  const params = useSearchParams();
  const [name, setName] = useState(""), [org, setOrg] = useState("");
  const [pw, setPw] = useState("");
  const [note, setNote] = useState<{ ok: boolean; t: string } | null>(null);
  const [pwNote, setPwNote] = useState<{ ok: boolean; t: string } | null>(null);

  // fill the form once the profile arrives (it loads after the page)
  const [filled, setFilled] = useState(false);
  if (profile && !filled) { setFilled(true); setName(profile.name); setOrg(profile.org); }

  useEffect(() => { if (params.get("reset")) document.getElementById("new-password")?.focus(); }, [params]);

  if (!ready) return <p className="text-[14px] text-muted">جارٍ التحميل…</p>;
  if (!session) {
    return (
      <Card className="mx-auto max-w-md p-6 text-center">
        <p className="text-[15px] text-ink">سجّل الدخول لترى حسابك.</p>
        <Button href="/login?next=/account" className="mt-4">تسجيل الدخول</Button>
      </Card>
    );
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase()!.from("profiles").update({ name: name.trim(), org: org.trim() }).eq("id", session!.user.id);
    if (error) return setNote({ ok: false, t: authError(error.message) });
    await refreshProfile();
    setNote({ ok: true, t: "تم الحفظ." });
  }
  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase()!.auth.updateUser({ password: pw });
    setPwNote(error ? { ok: false, t: authError(error.message) } : { ok: true, t: "تم تغيير كلمة المرور." });
    if (!error) setPw("");
  }

  const role = profile?.role ?? "student";
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="حسابي" subtitle={<><span dir="ltr">{session.user.email}</span> · {ROLE_AR[role]}</>} />
      <div className="grid gap-5">
        <Card>
          <CardHeader title="بياناتك" />
          <form onSubmit={save} className="grid gap-3.5 p-5">
            <label className="grid gap-1.5 text-[13px] font-medium text-ink">الاسم
              <input className={field} required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="grid gap-1.5 text-[13px] font-medium text-ink">{role === "company" ? "اسم الشركة" : "الجامعة"}
              <input className={field} maxLength={80} value={org} onChange={(e) => setOrg(e.target.value)} />
            </label>
            <div className="flex items-center gap-3">
              <Button type="submit">حفظ</Button>
              {note && <span className={note.ok ? "flex items-center gap-1 text-[13px] text-evidence" : "text-[13px] text-warn"}>{note.ok && <Check className="size-4" />}{note.t}</span>}
            </div>
          </form>
        </Card>

        {role === "student" && (
          <Link href="/student/study-world/match" className="group">
            <Card className="flex items-center gap-3 p-5 transition group-hover:border-primary/40">
              <Users className="size-5 text-primary" />
              <div className="flex-1"><div className="font-semibold text-ink">بطاقة التوفيق الأكاديمي</div><div className="text-[13px] text-muted">ما يراه الزملاء عنك، ومن يناسبك للمذاكرة.</div></div>
            </Card>
          </Link>
        )}
        {role === "supervisor" && (
          <Link href="/admin/eval" className="group">
            <Card className="flex items-center gap-3 p-5 transition group-hover:border-primary/40">
              <ClipboardList className="size-5 text-primary" />
              <div className="flex-1"><div className="font-semibold text-ink">نتائج تقييم غرفة الدراسة</div><div className="text-[13px] text-muted">كل التسجيلات التي رفعها الفريق.</div></div>
            </Card>
          </Link>
        )}

        <Card>
          <CardHeader icon={<KeyRound className="size-[18px]" />} title="كلمة المرور" />
          <form onSubmit={changePassword} className="grid gap-3.5 p-5">
            <label className="grid gap-1.5 text-[13px] font-medium text-ink">كلمة مرور جديدة
              <input id="new-password" className={field} dir="ltr" type="password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
            </label>
            <div className="flex items-center gap-3">
              <Button type="submit" variant="secondary">تغيير</Button>
              {pwNote && <span className={pwNote.ok ? "text-[13px] text-evidence" : "text-[13px] text-warn"}>{pwNote.t}</span>}
            </div>
          </form>
        </Card>

        <p className="text-[13px] text-muted">بياناتك (الدروس، جلسات غرفة الدراسة، رحلاتك) محفوظة في حسابك وتظهر على أي جهاز تسجّل منه. لا يُحفظ فيديو ولا صور أبدًا.</p>
        <div><Button variant="secondary" onClick={signOut}><LogOut className="size-4" /> تسجيل الخروج</Button></div>
      </div>
    </div>
  );
}
