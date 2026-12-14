"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, GraduationCap, Loader2, MailCheck } from "lucide-react";
import { Logo } from "@/components/logo";
import { authError, cloudEnabled, supabase, type Role } from "@/lib/cloud/supabase";
import { cn } from "@/lib/utils";

const field = "h-11 w-full rounded-xl border border-line bg-surface-2 px-3.5 text-[15px] text-ink placeholder:text-faint focus:border-primary focus:outline-none";
const HOME: Record<Role, string> = { student: "/student", company: "/company", supervisor: "/admin/eval" };

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"in" | "up" | "reset">(params.get("mode") === "up" ? "up" : "in");
  const [role, setRole] = useState<"student" | "company">(params.get("role") === "company" ? "company" : "student");
  const [name, setName] = useState(""), [org, setOrg] = useState("");
  const [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const next = params.get("next");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const sb = supabase();
    if (!sb) return;
    setBusy(true); setError(null);
    try {
      if (mode === "reset") {
        const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${location.origin}/account?reset=1` });
        if (error) throw error;
        setSent("أرسلنا رابط تغيير كلمة المرور إلى بريدك.");
      } else if (mode === "up") {
        const { data, error } = await sb.auth.signUp({
          email: email.trim(), password,
          options: { data: { name: name.trim(), role, org: org.trim() }, emailRedirectTo: `${location.origin}/login` },
        });
        if (error) throw error;
        if (data.session) router.replace(next ?? HOME[role]);
        else setSent("أرسلنا رسالة تأكيد إلى بريدك. افتحيها واضغطي الرابط، ثم سجّلي الدخول.");
      } else {
        const { data, error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        const { data: p } = await sb.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
        router.replace(next ?? HOME[(p?.role as Role) ?? "student"]);
      }
    } catch (err) {
      setError(authError(err instanceof Error ? err.message : String(err)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <aside className="atlas-night relative hidden overflow-hidden p-10 lg:flex lg:flex-col">
        <div className="atlas-contours pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative"><Logo light /></div>
        <div className="relative mt-auto max-w-md">
          <h1 className="font-display text-[34px] font-bold leading-tight text-white">طريقك من التعلّم إلى أول مشروع حقيقي</h1>
          <p className="mt-3 text-[15px] leading-7 text-[#B9BEDD]">حساب واحد يحفظ دروسك وجلسات غرفة الدراسة ورحلاتك حول العالم، ويوصلك بزملاء يذاكرون نفس موادك.</p>
        </div>
      </aside>

      <main className="flex items-center justify-center bg-bg px-4 py-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 lg:hidden"><Logo /></div>
          {!cloudEnabled ? (
            <p className="rounded-card border border-line bg-surface p-5 text-[14px] text-muted">الحسابات غير مفعّلة في هذه النسخة بعد. <Link href="/student" className="text-primary hover:underline">جرّب المنصة بدون حساب</Link></p>
          ) : sent ? (
            <div className="rounded-card border border-line bg-surface p-6 text-center shadow-soft">
              <MailCheck className="mx-auto size-10 text-evidence" />
              <p className="mt-3 text-[15px] text-ink">{sent}</p>
              <button onClick={() => { setSent(null); setMode("in"); }} className="mt-4 text-[14px] font-medium text-primary hover:underline">العودة لتسجيل الدخول</button>
            </div>
          ) : (
            <>
              <h2 className="font-display text-[26px] font-bold text-ink">
                {mode === "up" ? "أنشئ حسابك" : mode === "reset" ? "نسيت كلمة المرور" : "أهلًا بعودتك"}
              </h2>
              <p className="mt-1 text-[14px] text-muted">
                {mode === "up" ? "مجاني، ويأخذ أقل من دقيقة." : mode === "reset" ? "اكتب بريدك ونرسل لك رابطًا لتغييرها." : "سجّل الدخول لتكمل من حيث توقفت."}
              </p>

              <form onSubmit={submit} className="mt-6 grid gap-3.5">
                {mode === "up" && (
                  <>
                    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="نوع الحساب">
                      {([["student", "طالب", GraduationCap], ["company", "شركة", Building2]] as const).map(([id, label, Icon]) => (
                        <button key={id} type="button" role="radio" aria-checked={role === id} onClick={() => setRole(id)}
                          className={cn("flex h-11 items-center justify-center gap-2 rounded-xl border text-[14px] transition",
                            role === id ? "border-primary bg-primary-soft font-semibold text-primary-ink" : "border-line bg-surface text-muted hover:text-ink")}>
                          <Icon className="size-4" /> {label}
                        </button>
                      ))}
                    </div>
                    <label className="grid gap-1.5 text-[13px] font-medium text-ink">{role === "company" ? "اسم المسؤول" : "الاسم"}
                      <input className={field} required maxLength={40} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                    </label>
                    <label className="grid gap-1.5 text-[13px] font-medium text-ink">{role === "company" ? "اسم الشركة" : "الجامعة (اختياري)"}
                      <input className={field} required={role === "company"} maxLength={80} value={org} onChange={(e) => setOrg(e.target.value)} autoComplete="organization" />
                    </label>
                  </>
                )}
                <label className="grid gap-1.5 text-[13px] font-medium text-ink">البريد الإلكتروني
                  <input className={field} dir="ltr" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                </label>
                {mode !== "reset" && (
                  <label className="grid gap-1.5 text-[13px] font-medium text-ink">
                    <span className="flex items-center justify-between">كلمة المرور
                      {mode === "in" && <button type="button" onClick={() => { setMode("reset"); setError(null); }} className="text-[12px] font-normal text-primary hover:underline">نسيتها؟</button>}
                    </span>
                    <input className={field} dir="ltr" type="password" required minLength={mode === "up" ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "up" ? "new-password" : "current-password"} />
                    {mode === "up" && <span className="text-[12px] font-normal text-faint">8 أحرف على الأقل.</span>}
                  </label>
                )}
                {error && <p role="alert" className="rounded-xl bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>}
                <button disabled={busy} className="mt-1 flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-[15px] font-semibold text-white transition hover:opacity-90 disabled:opacity-60 dark:text-[#0a0e23]">
                  {busy && <Loader2 className="size-4 animate-spin" />}
                  {mode === "up" ? "إنشاء الحساب" : mode === "reset" ? "أرسل الرابط" : "دخول"}
                </button>
              </form>

              <p className="mt-6 text-center text-[14px] text-muted">
                {mode === "up" ? "عندك حساب؟ " : mode === "reset" ? "تذكّرتها؟ " : "جديد في مسلك؟ "}
                <button onClick={() => { setMode(mode === "up" || mode === "reset" ? "in" : "up"); setError(null); }} className="font-semibold text-primary hover:underline">
                  {mode === "up" || mode === "reset" ? "سجّل الدخول" : "أنشئ حسابًا"}
                </button>
              </p>
              <p className="mt-3 text-center text-[12px] text-faint"><Link href="/student" className="hover:underline">أو جرّب المنصة ببيانات تجريبية</Link></p>
              <p className="mt-2 text-center text-[12px] text-faint">بإنشاء حساب توافق على <Link href="/privacy" className="underline hover:text-ink">سياسة الخصوصية</Link>.</p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
