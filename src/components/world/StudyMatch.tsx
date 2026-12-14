"use client";
// «زميل من مقررك»: each student fills a short card, sees the best study partners for her, and sends a request.
// When the other side accepts, both get the same Study Together room code. No phone or email is ever shown.
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Eye, EyeOff, Loader2, Plus, RefreshCw, Send, Users, X } from "lucide-react";
import { Badge, Button, Card, CardHeader } from "@/components/ui";
import { useAuth } from "@/components/account";
import { authError, cloudEnabled, supabase } from "@/lib/cloud/supabase";
import { LANGS, SUBJECT_SUGGESTIONS, TIMES, cleanCard, rank, type MatchCard } from "@/lib/matching";
import { newCode } from "@/lib/studyTogether";
import { cn, pc } from "@/lib/utils";

type Req = { id: string; from_id: string; to_id: string; message: string; status: "pending" | "accepted" | "declined"; room_code: string | null; created_at: string };
const field = "h-11 w-full rounded-xl border border-line bg-surface-2 px-3.5 text-[15px] text-ink placeholder:text-faint focus:border-primary focus:outline-none";
const EMPTY = { name: "", university: "", major: "", country: "", subjects: [] as string[], times: [] as string[], langs: ["ar"], goal: "", visible: true };

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("rounded-full border px-3 py-1.5 text-[13px] transition", on ? "border-primary bg-primary-soft font-semibold text-primary-ink" : "border-line bg-surface text-muted hover:text-ink")}>
      {children}
    </button>
  );
}

export default function StudyMatch() {
  const { ready, session, profile } = useAuth();
  const uid = session?.user.id ?? null;
  const [mine, setMine] = useState<typeof EMPTY | null>(null);
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const [cards, setCards] = useState<MatchCard[]>([]);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subject, setSubject] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    const sb = supabase();
    if (!sb || !uid) return;
    setLoading(true);
    const [c, r] = await Promise.all([
      sb.from("match_cards").select("user_id,name,university,major,country,subjects,times,langs,goal,visible").limit(1000),
      sb.from("match_requests").select("*").order("created_at", { ascending: false }),
    ]);
    if (c.error || r.error) setError(authError((c.error ?? r.error)!.message));
    const all = (c.data ?? []) as MatchCard[];
    setCards(all);
    setReqs((r.data ?? []) as Req[]);
    const own = all.find((x) => x.user_id === uid);
    setMine((m) => m ?? (own ? { ...own } : { ...EMPTY, name: profile?.name ?? "", university: profile?.org ?? "" }));
    setSaved(Boolean(own));
    setEditing((e) => e || !own);
    setLoading(false);
  }, [uid, profile?.name, profile?.org]);

  useEffect(() => {
    if (!uid) return;
    // first load, then again whenever the student comes back to the tab
    const t = window.setTimeout(load, 0);
    const again = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", again);
    return () => { window.clearTimeout(t); document.removeEventListener("visibilitychange", again); };
  }, [uid, load]);

  const matches = useMemo(() => (mine && uid && saved ? rank({ ...mine, user_id: uid }, cards) : []), [mine, uid, saved, cards]);
  const nameOf = (id: string) => cards.find((c) => c.user_id === id)?.name ?? "زميل";
  const withMe = (id: string) => reqs.find((r) => (r.from_id === uid && r.to_id === id) || (r.to_id === uid && r.from_id === id));

  if (!cloudEnabled) return <Card className="p-6 text-[14px] text-muted">التوفيق الأكاديمي يحتاج الحسابات، وهي غير مفعّلة في هذه النسخة بعد.</Card>;
  if (!ready) return <p className="text-[14px] text-muted">جارٍ التحميل…</p>;
  if (!session) {
    return (
      <Card className="mx-auto max-w-lg p-6 text-center">
        <Users className="mx-auto size-9 text-primary" />
        <p className="mt-3 text-[15px] text-ink">سجّل الدخول لتعبئة بطاقتك ورؤية الزملاء المناسبين لك.</p>
        <Button href="/login?next=/student/study-world/match" className="mt-4">تسجيل الدخول</Button>
      </Card>
    );
  }
  if (profile && profile.role !== "student") return <Card className="p-6 text-[14px] text-muted">التوفيق الأكاديمي متاح لحسابات الطلاب فقط.</Card>;

  async function saveCard(e: React.FormEvent) {
    e.preventDefault();
    if (!mine || !uid) return;
    if (!mine.subjects.length) return setError("أضف مادة واحدة على الأقل.");
    setBusy("card"); setError(null);
    const clean = cleanCard({ ...mine, user_id: uid } as MatchCard);
    const { error } = await supabase()!.from("match_cards").upsert({ ...clean, user_id: uid, updated_at: new Date().toISOString() });
    setBusy(null);
    if (error) return setError(authError(error.message));
    setMine(clean); setSaved(true); setEditing(false);
    load();
  }

  async function request(to: string) {
    setBusy(to); setError(null);
    const { error } = await supabase()!.from("match_requests").insert({ from_id: uid, to_id: to });
    setBusy(null);
    if (error) return setError(authError(error.message));
    load();
  }
  async function answer(r: Req, accept: boolean) {
    setBusy(r.id); setError(null);
    const { error } = await supabase()!.from("match_requests")
      .update(accept ? { status: "accepted", room_code: newCode() } : { status: "declined" }).eq("id", r.id);
    setBusy(null);
    if (error) return setError(authError(error.message));
    load();
  }
  async function remove(r: Req) {
    setBusy(r.id);
    await supabase()!.from("match_requests").delete().eq("id", r.id);
    setBusy(null);
    load();
  }

  const addSubject = (s: string) => {
    const v = s.trim();
    if (!v || !mine || mine.subjects.includes(v) || mine.subjects.length >= 12) return;
    setMine({ ...mine, subjects: [...mine.subjects, v] });
    setSubject("");
  };
  const flip = (k: "times" | "langs", id: string) => mine && setMine({ ...mine, [k]: mine[k].includes(id) ? mine[k].filter((x) => x !== id) : [...mine[k], id] });

  const incoming = reqs.filter((r) => r.to_id === uid && r.status === "pending");
  const partners = reqs.filter((r) => r.status === "accepted");
  const outgoing = reqs.filter((r) => r.from_id === uid && r.status !== "accepted");

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
      <div className="grid content-start gap-5">
        {error && <p role="alert" className="rounded-xl bg-warn-soft px-3 py-2 text-[13px] text-warn">{error}</p>}

        {(incoming.length > 0 || partners.length > 0) && (
          <Card>
            <CardHeader title="زملاؤك وطلباتك" />
            <div className="divide-y divide-line px-5 pb-2">
              {incoming.map((r) => (
                <div key={r.id} className="flex flex-wrap items-center gap-3 py-3.5">
                  <div className="min-w-[11rem] flex-1">
                    <div className="font-semibold text-ink">{nameOf(r.from_id)} <span className="text-[13px] font-normal text-muted">يبغى يذاكر معك</span></div>
                    {r.message && <p className="text-[13px] text-muted">{r.message}</p>}
                  </div>
                  <Button size="sm" disabled={busy === r.id} onClick={() => answer(r, true)}><Check className="size-4" /> قبول</Button>
                  <Button size="sm" variant="secondary" disabled={busy === r.id} onClick={() => answer(r, false)}>اعتذار</Button>
                </div>
              ))}
              {partners.map((r) => {
                const other = r.from_id === uid ? r.to_id : r.from_id;
                return (
                  <div key={r.id} className="flex flex-wrap items-center gap-3 py-3.5">
                    <div className="min-w-[11rem] flex-1">
                      <div className="font-semibold text-ink">{nameOf(other)}</div>
                      <div className="text-[13px] text-muted">زميل مذاكرة · رمز غرفتكم <span className="num font-semibold text-ink" dir="ltr">{r.room_code}</span></div>
                    </div>
                    <Button size="sm" href={`/student/study-world/together?room=${r.room_code}`}>ادخلوا الغرفة</Button>
                    <button onClick={() => remove(r)} aria-label="إنهاء الزمالة" className="grid size-8 place-items-center rounded-lg text-faint hover:bg-surface-2 hover:text-ink"><X className="size-4" /></button>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        <Card>
          <CardHeader title="زملاء يناسبونك" subtitle={saved ? "مرتّبين حسب المواد المشتركة ثم وقت المذاكرة" : "احفظ بطاقتك أولًا لنقترح عليك"}
            action={<button onClick={load} aria-label="تحديث" className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink"><RefreshCw className={cn("size-4", loading && "animate-spin")} /></button>} />
          <div className="divide-y divide-line px-5 pb-2">
            {saved && !loading && matches.length === 0 && (
              <p className="py-6 text-center text-[14px] text-muted">ما فيه زملاء بموادك أو أوقاتك حتى الآن. ادعُ زملاءك يسجّلون، وارجع لاحقًا.</p>
            )}
            {matches.map((m) => {
              const r = withMe(m.card.user_id);
              return (
                <div key={m.card.user_id} className="flex flex-wrap items-start gap-3 py-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-[16px] font-bold text-primary-ink">{m.card.name.slice(0, 1)}</span>
                  <div className="min-w-[11rem] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink">{m.card.name}</span>
                      <Badge tone="primary"><span className="num">{pc(m.score)}</span> توافق</Badge>
                    </div>
                    <div className="text-[13px] text-muted">{[m.card.major, m.card.university, m.card.country].filter(Boolean).join(" · ")}</div>
                    <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-ink/80">
                      {m.reasons.map((x) => <li key={x} className="flex items-center gap-1"><Check className="size-3.5 text-evidence" />{x}</li>)}
                    </ul>
                    {m.card.goal && <p className="mt-1.5 text-[13px] text-muted">«{m.card.goal}»</p>}
                  </div>
                  {!r ? (
                    <Button size="sm" disabled={busy === m.card.user_id} onClick={() => request(m.card.user_id)}>
                      {busy === m.card.user_id ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} اطلب المذاكرة
                    </Button>
                  ) : r.status === "accepted" ? <Badge tone="evidence">زميلك</Badge>
                    : r.status === "declined" ? <Badge>اعتذر</Badge>
                    : r.from_id === uid ? <Badge tone="info">بانتظار الرد</Badge> : <Badge tone="warn">طلبك ينتظر ردك</Badge>}
                </div>
              );
            })}
          </div>
        </Card>
        {outgoing.some((r) => r.status === "pending") && (
          <p className="text-[12px] text-faint">أرسلت <span className="num">{outgoing.filter((r) => r.status === "pending").length}</span> طلبات بانتظار الرد.</p>
        )}
      </div>

      {/* the student's own card */}
      <Card className="self-start">
        <CardHeader title="بطاقتك" subtitle="هذا كل ما يراه الزملاء عنك: لا بريد ولا رقم جوال" />
        {mine && (editing ? (
          <form onSubmit={saveCard} className="grid gap-3.5 p-5">
            <label className="grid gap-1.5 text-[13px] font-medium text-ink">الاسم الظاهر
              <input className={field} required maxLength={40} value={mine.name} onChange={(e) => setMine({ ...mine, name: e.target.value })} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1.5 text-[13px] font-medium text-ink">التخصص
                <input className={field} maxLength={60} value={mine.major} onChange={(e) => setMine({ ...mine, major: e.target.value })} placeholder="علوم الحاسب" />
              </label>
              <label className="grid gap-1.5 text-[13px] font-medium text-ink">الدولة
                <input className={field} maxLength={40} value={mine.country} onChange={(e) => setMine({ ...mine, country: e.target.value })} placeholder="السعودية" />
              </label>
            </div>
            <label className="grid gap-1.5 text-[13px] font-medium text-ink">الجامعة
              <input className={field} maxLength={80} value={mine.university} onChange={(e) => setMine({ ...mine, university: e.target.value })} />
            </label>
            <div className="grid gap-1.5 text-[13px] font-medium text-ink">المواد التي تذاكرها
              <div className="flex flex-wrap gap-1.5">
                {mine.subjects.map((s) => (
                  <span key={s} className="flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-[13px] text-primary-ink">
                    {s}<button type="button" aria-label={`حذف ${s}`} onClick={() => setMine({ ...mine, subjects: mine.subjects.filter((x) => x !== s) })}><X className="size-3.5" /></button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input className={field} list="subject-ideas" maxLength={40} value={subject} placeholder="اكتب مادة واضغط إضافة"
                  onChange={(e) => setSubject(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSubject(subject); } }} />
                <Button type="button" variant="secondary" onClick={() => addSubject(subject)} aria-label="إضافة"><Plus className="size-4" /></Button>
              </div>
              <datalist id="subject-ideas">{SUBJECT_SUGGESTIONS.map((s) => <option key={s} value={s} />)}</datalist>
            </div>
            <div className="grid gap-1.5 text-[13px] font-medium text-ink">متى تذاكر عادة؟
              <div className="flex flex-wrap gap-1.5">{TIMES.map((t) => <Toggle key={t.id} on={mine.times.includes(t.id)} onClick={() => flip("times", t.id)}>{t.ar}</Toggle>)}</div>
            </div>
            <div className="grid gap-1.5 text-[13px] font-medium text-ink">لغة المذاكرة
              <div className="flex flex-wrap gap-1.5">{LANGS.map((l) => <Toggle key={l.id} on={mine.langs.includes(l.id)} onClick={() => flip("langs", l.id)}>{l.ar}</Toggle>)}</div>
            </div>
            <label className="grid gap-1.5 text-[13px] font-medium text-ink">هدفك (اختياري)
              <input className={field} maxLength={140} value={mine.goal} onChange={(e) => setMine({ ...mine, goal: e.target.value })} placeholder="أراجع للنهائي قبل نهاية الشهر" />
            </label>
            <label className="flex items-center gap-2 text-[14px] text-ink">
              <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={mine.visible} onChange={(e) => setMine({ ...mine, visible: e.target.checked })} />
              أظهر بطاقتي للزملاء
            </label>
            <Button type="submit" disabled={busy === "card"}>{busy === "card" && <Loader2 className="size-4 animate-spin" />} حفظ البطاقة</Button>
          </form>
        ) : (
          <div className="grid gap-3 p-5 text-[14px]">
            <div className="font-semibold text-ink">{mine.name}</div>
            <div className="text-muted">{[mine.major, mine.university, mine.country].filter(Boolean).join(" · ") || "—"}</div>
            <div className="flex flex-wrap gap-1.5">{mine.subjects.map((s) => <Badge key={s} tone="primary">{s}</Badge>)}</div>
            <div className="text-[13px] text-muted">{TIMES.filter((t) => mine.times.includes(t.id)).map((t) => t.ar).join("، ") || "بدون وقت محدد"}</div>
            <div className="flex items-center gap-1.5 text-[13px] text-muted">{mine.visible ? <><Eye className="size-4" /> ظاهرة للزملاء</> : <><EyeOff className="size-4" /> مخفية</>}</div>
            <Button variant="secondary" onClick={() => setEditing(true)}>تعديل البطاقة</Button>
          </div>
        ))}
      </Card>
      <p className="text-[12px] text-faint lg:col-span-2">بعد القبول تحصلون على رمز غرفة في <Link href="/student/study-world/together" className="text-primary hover:underline">«ذاكر مع أحد»</Link>. لا نشارك البريد أو رقم الجوال أبدًا.</p>
    </div>
  );
}
