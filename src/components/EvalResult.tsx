"use client";
// Result of an evaluation recording: the plan's targets, the CSV for evaluate_recording.py, and an upload for the team.
import { useMemo, useState } from "react";
import { Check, CloudUpload, Download, Loader2, X } from "lucide-react";
import { Badge, Button, Card, CardHeader } from "@/components/ui";
import { useAuth } from "@/components/account";
import { CURRENT_PERCLOS, evaluate, toCsv, type EvalReport, type EvalRow } from "@/lib/evalReport";
import { authError, supabase } from "@/lib/cloud/supabase";
import { pc } from "@/lib/utils";

const pct = (v: number | null) => (v === null ? "—" : pc(Math.round(v * 100)));
const LABEL_AR: Record<string, string> = { focused: "مركّزة", phone: "جوال", distracted: "مشتّتة", sleepy: "نعسانة", "(no label)": "بدون تصنيف" };

function Target({ met }: { met: boolean | null }) {
  if (met === null) return <Badge>لا بيانات كافية</Badge>;
  return met ? <Badge tone="evidence"><Check className="size-3" /> حقّق الهدف</Badge> : <Badge tone="warn"><X className="size-3" /> لم يحقق</Badge>;
}

export function ReportView({ r }: { r: EvalReport }) {
  const level = r.drowsy.find((d) => Math.abs(d.level - CURRENT_PERCLOS) < 1e-9);
  return (
    <div className="grid gap-4 text-[14px]">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
        <span>المدة: <span className="num font-semibold text-ink">{r.minutes.toFixed(1)}</span> دقيقة</span>
        {Object.entries(r.labelled).map(([k, v]) => <span key={k}>{LABEL_AR[k] ?? k}: <span className="num">{v.toFixed(1)}</span> د</span>)}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between gap-2"><span className="font-semibold text-ink">التركيز (قاعدة 10 ثوانٍ)</span>{r.focus ? <Target met={r.focus.rule10s.met} /> : <Target met={null} />}</div>
          {r.focus && <p className="mt-1.5 text-[13px] text-muted">الدقة المتوازنة <span className="num font-semibold text-ink">{pct(r.focus.rule10s.balanced)}</span> · F1 مركّز <span className="num">{pct(r.focus.rule10s.f1Focused)}</span> · F1 مشتّت <span className="num">{pct(r.focus.rule10s.f1Distracted)}</span><br />الهدف: دقة متوازنة أعلى من {pc(88)} وكل F1 ≥ {pc(85)}</p>}
        </div>
        <div className="rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between gap-2"><span className="font-semibold text-ink">التنبيهات الخاطئة</span><Target met={r.alerts.met} /></div>
          <p className="mt-1.5 text-[13px] text-muted">رنّ <span className="num">{r.alerts.fired}</span> مرة: <span className="num">{r.alerts.whileFocused}</span> وأنتِ مركّزة، و<span className="num">{r.alerts.whileNotFocused}</span> وأنتِ مشتّتة فعلًا.<br />
            المعدل <span className="num font-semibold text-ink">{r.alerts.perHourFocused === null ? "—" : r.alerts.perHourFocused.toFixed(1)}</span> في الساعة · الهدف ≤ 2</p>
        </div>
        <div className="rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between gap-2"><span className="font-semibold text-ink">الجوال</span><Target met={r.phone.share === null ? null : r.phone.share >= 0.8} /></div>
          <p className="mt-1.5 text-[13px] text-muted">اكتُشف <span className="num font-semibold text-ink">{pct(r.phone.share)}</span> من وقت الجوال · ظهر خطأً <span className="num">{r.phone.falseSeconds.toFixed(0)}</span> ث وأنتِ مركّزة</p>
        </div>
        <div className="rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between gap-2"><span className="font-semibold text-ink">النعاس (PERCLOS {CURRENT_PERCLOS})</span><Target met={level && r.labelled.sleepy ? Math.min(level.f1Sleepy, level.f1Awake) >= 0.8 : null} /></div>
          {level && <p className="mt-1.5 text-[13px] text-muted">F1 نعسان <span className="num">{pct(level.f1Sleepy)}</span> · F1 صاحٍ <span className="num">{pct(level.f1Awake)}</span> · إنذارات خاطئة <span className="num">{level.falsePerHour === null ? "—" : level.falsePerHour.toFixed(1)}</span>/ساعة</p>}
        </div>
      </div>
      {r.speed && (
        <p className="text-[13px] text-muted">السرعة: <span className="num font-semibold text-ink">{Math.round(r.speed.medianMs)}</span> ms لكل إطار (<span className="num">{r.speed.fps.toFixed(1)}</span> إطار/ث) · الهدف ≤ 200 ms <Target met={r.speed.met} /></p>
      )}
      {r.drowsy.length > 0 && (
        <details className="text-[13px]">
          <summary className="cursor-pointer text-primary">مستويات PERCLOS كلها</summary>
          <table className="mt-2 w-full text-[12px]">
            <thead><tr className="text-right text-faint"><th className="py-1 font-medium">المستوى</th><th className="font-medium">كشف النعاس</th><th className="font-medium">خاطئة/ساعة</th><th className="font-medium">F1 نعسان</th><th className="font-medium">F1 صاحٍ</th></tr></thead>
            <tbody className="num">
              {r.drowsy.map((d) => (
                <tr key={d.level} className={Math.abs(d.level - CURRENT_PERCLOS) < 1e-9 ? "font-semibold text-ink" : "text-muted"}>
                  <td className="py-0.5">{d.level.toFixed(2)}</td><td>{pct(d.recall)}</td><td>{d.falsePerHour === null ? "—" : d.falsePerHour.toFixed(1)}</td><td>{pct(d.f1Sleepy)}</td><td>{pct(d.f1Awake)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
      <p className="text-[12px] text-faint">نتيجة من جلسة واحدة مؤشر أولي فقط. اجمعوا تسجيلات من عدة أشخاص وظروف (إضاءة، نظارة، زاوية) قبل اعتماد الرقم.</p>
    </div>
  );
}

export default function EvalResult({ rows }: { rows: EvalRow[] }) {
  const report = useMemo(() => evaluate(rows), [rows]);
  const { session } = useAuth();
  const [condition, setCondition] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | string>("idle");

  function download() {
    const blob = new Blob([toCsv(rows)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `eval_log_web_${new Date().toISOString().slice(0, 19).replace(/[-:T]/g, "")}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function upload() {
    setState("busy");
    const { error } = await supabase()!.from("eval_runs").insert({
      condition: condition.trim().slice(0, 60), device: navigator.userAgent.slice(0, 120),
      minutes: report.minutes, report, csv: toCsv(rows),
    });
    setState(error ? authError(error.message) : "done");
  }

  return (
    <Card>
      <CardHeader title="نتيجة جلسة التقييم" subtitle="مقارنة ما حدّدتِه بما قررته الغرفة (أرقام فقط، بلا فيديو)" />
      <div className="grid gap-4 p-5">
        <ReportView r={report} />
        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
          <Button variant="secondary" onClick={download}><Download className="size-4" /> تنزيل CSV</Button>
          {session ? (
            state === "done" ? <Badge tone="evidence"><Check className="size-3" /> وصلت للفريق</Badge> : (
              <>
                <input value={condition} onChange={(e) => setCondition(e.target.value)} maxLength={60} placeholder="الظروف: إضاءة خافتة، نظارة…"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-[14px] text-ink placeholder:text-faint focus:border-primary focus:outline-none" />
                <Button onClick={upload} disabled={state === "busy"}>{state === "busy" ? <Loader2 className="size-4 animate-spin" /> : <CloudUpload className="size-4" />} أرسل للفريق</Button>
              </>
            )
          ) : <span className="text-[12px] text-faint">سجّلي الدخول لإرسال النتيجة للفريق.</span>}
          {state !== "idle" && state !== "busy" && state !== "done" && <p className="w-full text-[13px] text-warn">{state}</p>}
        </div>
        <p className="text-[12px] text-faint">ملف CSV بنفس أعمدة <span dir="ltr">all_in_one_demo.py --eval</span>، فيُقرأ مباشرة بـ <span dir="ltr">evaluate_recording.py</span>.</p>
      </div>
    </Card>
  );
}
