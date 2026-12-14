"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Play, CheckCircle2, XCircle, Loader2, Bot, Send, Lightbulb, Database, ChevronDown, Trophy, Ban, RotateCcw, ArrowRight } from "lucide-react";
import { Card, Badge, Button } from "@/components/ui";
import { Paywall } from "@/components/paywall";
import type { Practical, Task } from "@/lib/practicals";
import { runPython, runSql, type RunResult, type SqlResult } from "@/lib/runners";
import { useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

type Output = { kind: "py"; r: RunResult } | { kind: "sql"; r: SqlResult } | null;
type Status = "idle" | "passed" | "failed";
type Msg = { role: "user" | "assistant"; text: string; offline?: boolean };

const draftKey = (c: string, t: string) => `maslak-draft:${c}:${t}`;
const readDraft = (c: string, t: Task) => { try { return localStorage.getItem(draftKey(c, t.id)) ?? t.starter; } catch { return t.starter; } };

const noop = () => () => {};

/** Drafts live in localStorage, so the editor mounts only in the browser. */
export function PracticalRunner(props: { practical: Practical; courseTitle: string }) {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const { subscribed } = useProgress();
  if (!hydrated) return <Card className="h-[480px] animate-pulse bg-surface-2/60" />;
  if (!subscribed) return <Paywall what="الاختبار العملي" />;
  return <Runner {...props} />;
}

function Runner({ practical, courseTitle }: { practical: Practical; courseTitle: string }) {
  const { tasks } = practical;
  const { progress, savePractical } = useProgress();
  const [ti, setTi] = useState(0);
  const task = tasks[ti];
  const [codes, setCodes] = useState<Record<string, string>>(() => Object.fromEntries(tasks.map((t) => [t.id, readDraft(practical.courseId, t)])));
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [out, setOut] = useState<Output>(null);
  const [busy, setBusy] = useState<null | "loading" | "run" | "check">(null);
  const [firstLoad, setFirstLoad] = useState(true);
  const [showData, setShowData] = useState(false);
  const [done, setDone] = useState(false);
  const code = codes[task.id];
  const saved = progress.practical[practical.courseId];

  const setCode = (v: string) => {
    setCodes((c) => ({ ...c, [task.id]: v }));
    try { localStorage.setItem(draftKey(practical.courseId, task.id), v); } catch {}
  };

  const exec = async (check: boolean) => {
    setBusy(firstLoad ? "loading" : check ? "check" : "run");
    try {
      if (practical.runtime === "python") {
        const prelude = practical.chain ? tasks.slice(0, ti).map((t) => codes[t.id]).join("\n\n") : undefined;
        const r = await runPython({ setup: practical.setup, prelude, code, tests: check ? task.tests : undefined, packages: practical.packages });
        setOut({ kind: "py", r });
        if (check) setStatus((s) => ({ ...s, [task.id]: r.ok && r.passed ? "passed" : "failed" }));
      } else {
        const r = await runSql({ schema: practical.setup ?? "", code, expected: check ? task.expected : undefined, ordered: task.ordered });
        setOut({ kind: "sql", r });
        if (check) setStatus((s) => ({ ...s, [task.id]: r.ok && r.passed ? "passed" : "failed" }));
      }
    } catch (e) {
      setOut({ kind: "py", r: { ok: false, stdout: "", images: [], error: `Could not start the runner: ${(e as Error).message}. Check your connection and try again.` } });
    } finally {
      setFirstLoad(false);
      setBusy(null);
    }
  };

  const passedCount = tasks.filter((t) => status[t.id] === "passed").length;
  const finish = () => { savePractical(practical.courseId, passedCount, tasks.length); setDone(true); };
  const lastError = out ? (out.r.ok ? (out.r.passed === false ? out.r.message : undefined) : out.r.error) : undefined;

  if (done) {
    const pass = passedCount / tasks.length >= 2 / 3;
    return (
      <Card className="rise mx-auto max-w-lg p-8 text-center">
        <div className={cn("mx-auto grid size-16 place-items-center rounded-full", pass ? "bg-evidence-soft text-evidence" : "bg-warn-soft text-warn")}><Trophy className="size-8" /></div>
        <div className="num mt-4 text-4xl font-bold text-ink">{passedCount}/{tasks.length}</div>
        <p className="mt-2 text-muted">{pass ? `اجتزت الاختبار العملي لكورس «${courseTitle}».` : "تحتاج مهمتين على الأقل للنجاح. راجع الدروس وحاول مرة أخرى."}</p>
        <p className="mt-1 text-[12px] text-faint">نتيجتك محفوظة في هذا المتصفح.</p>
        <div className="mt-6 flex justify-center gap-2">
          <Button variant="secondary" onClick={() => setDone(false)}><RotateCcw className="size-4" /> العودة للمهام</Button>
          <Button href="/student/learn">كل الكورسات</Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="min-w-0 space-y-4">
        {/* Task tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {tasks.map((t, i) => (
            <button key={t.id} onClick={() => { setTi(i); setOut(null); }}
              className={cn("flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[13px] transition",
                i === ti ? "border-primary bg-primary-soft font-semibold text-primary-ink" : "border-line bg-surface text-muted hover:text-ink")}>
              {status[t.id] === "passed" ? <CheckCircle2 className="size-4 text-evidence" /> : status[t.id] === "failed" ? <XCircle className="size-4 text-risk" /> : <span className="num grid size-4 place-items-center text-[11px]">{i + 1}</span>}
              <span dir="ltr">{t.title}</span>
            </button>
          ))}
          <span className="mr-auto text-[13px] text-muted">المنجز: <span className="num font-semibold text-ink">{passedCount}/{tasks.length}</span>{saved && <> · أفضل نتيجة سابقة <span className="num">{saved.score}/{saved.total}</span></>}</span>
        </div>

        <Card className="p-5" dir="ltr">
          <div className="text-left">
            <div className="text-[12px] font-medium uppercase tracking-wide text-faint">Task {ti + 1} of {tasks.length}</div>
            <h2 className="mt-1 text-lg font-bold text-ink">{task.title}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink/90">{renderInline(task.prompt)}</p>
            {practical.dataPreview && (
              <div className="mt-4">
                <button onClick={() => setShowData(!showData)} className="flex items-center gap-1.5 text-[13px] font-medium text-primary">
                  <Database className="size-4" /> {practical.runtime === "sql" ? "Database tables" : "Data preview"} <ChevronDown className={cn("size-4 transition", showData && "rotate-180")} />
                </button>
                {showData && <pre className="rise mt-2 max-h-56 overflow-auto rounded-xl bg-surface-2 p-3 font-mono text-[12px] leading-5 text-ink">{practical.dataPreview}</pre>}
              </div>
            )}
          </div>
        </Card>

        <Card className="overflow-hidden" dir="ltr">
          <div className="flex items-center justify-between border-b border-line bg-surface-2/60 px-4 py-2">
            <span className="font-mono text-[12px] text-muted">{practical.runtime === "sql" ? "query.sql" : "solution.py"}</span>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onClick={() => exec(false)} disabled={!!busy}>
                {busy === "run" || busy === "loading" ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5" />} Run
              </Button>
              <Button size="sm" onClick={() => exec(true)} disabled={!!busy}>
                {busy === "check" ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />} Check
              </Button>
            </div>
          </div>
          <textarea value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} aria-label="Code editor"
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                e.preventDefault();
                const el = e.currentTarget, s = el.selectionStart, en = el.selectionEnd;
                const v = code.slice(0, s) + "    " + code.slice(en);
                setCode(v);
                requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = s + 4; });
              }
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") { e.preventDefault(); exec(false); }
            }}
            className="block min-h-[260px] w-full resize-y bg-[#0d1130] p-4 font-mono text-[13px] leading-6 text-[#dfe3ff] outline-none" />
          <Console out={out} busy={busy} />
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12px] text-muted">الكود يعمل داخل متصفحك بالكامل. <span className="ltr">Ctrl + Enter</span> للتشغيل.</p>
          <Button onClick={finish} disabled={passedCount === 0}>تسليم الاختبار · <span className="num" dir="ltr">{passedCount}/{tasks.length}</span></Button>
        </div>
      </div>

      <AssistantPanel key={task.id} task={task} code={code} lastError={lastError} />
    </div>
  );
}

function renderInline(text: string) {
  return text.split(/(`[^`]+`)/).map((p, i) => p.startsWith("`") ? <code key={i} className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[13px] text-primary-ink">{p.slice(1, -1)}</code> : p);
}

function Console({ out, busy }: { out: Output; busy: string | null }) {
  if (busy === "loading") return <div className="flex items-center gap-2 border-t border-line p-4 text-[13px] text-muted"><Loader2 className="size-4 animate-spin" /> Loading the runtime… the first run can take 10–20 seconds.</div>;
  if (!out) return <div className="border-t border-line p-4 text-[13px] text-faint">Output appears here. Run to try your code, Check to run the tests.</div>;
  const r = out.r;
  return (
    <div className="space-y-3 border-t border-line p-4 text-left">
      {r.passed === true && <div className="rise flex items-center gap-2 rounded-xl bg-evidence-soft p-3 text-[14px] font-semibold text-evidence"><CheckCircle2 className="size-5" /> All checks passed.</div>}
      {r.passed === false && <div className="rise flex items-start gap-2 rounded-xl bg-risk-soft p-3 text-[14px] text-ink"><XCircle className="mt-0.5 size-5 shrink-0 text-risk" /><span><span className="font-semibold">Not yet: </span>{r.message}</span></div>}
      {!r.ok && <pre className="whitespace-pre-wrap rounded-xl bg-risk-soft p-3 font-mono text-[12px] text-risk">{r.error}</pre>}
      {out.kind === "py" && out.r.stdout && <pre className="max-h-64 overflow-auto rounded-xl bg-surface-2 p-3 font-mono text-[12px] leading-5 text-ink">{out.r.stdout}</pre>}
      {out.kind === "py" && out.r.images.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={`data:image/png;base64,${src}`} alt={`Figure ${i + 1}`} className="max-w-full rounded-xl border border-line bg-white" />
      ))}
      {out.kind === "sql" && out.r.table && (
        <div className="max-h-72 overflow-auto rounded-xl border border-line">
          <table className="w-full text-[12px]">
            <thead className="sticky top-0 bg-surface-2"><tr>{out.r.table.columns.map((c) => <th key={c} className="px-3 py-2 text-left font-mono font-medium text-muted">{c}</th>)}</tr></thead>
            <tbody>{out.r.table.rows.slice(0, 50).map((row, i) => <tr key={i} className="border-t border-line/60">{row.map((v, j) => <td key={j} className="px-3 py-1.5 font-mono text-ink">{v === null ? "NULL" : String(v)}</td>)}</tr>)}</tbody>
          </table>
          {out.r.table.rows.length === 0 && <p className="p-3 text-[12px] text-faint">Query returned no rows.</p>}
        </div>
      )}
    </div>
  );
}

function AssistantPanel({ task, code, lastError }: { task: Task; code: string; lastError?: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", text: "أنا مساعد الاختبار العملي. أساعدك بالتلميحات والأسئلة الموجّهة وشرح الأخطاء، ولا أكتب الحل. اسألني بالعربي أو الإنجليزي." }]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [hintLevel, setHintLevel] = useState(0);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [msgs]);

  const localHint = () => {
    const h = task.hints[Math.min(hintLevel, 2)];
    setHintLevel((l) => Math.min(l + 1, 3));
    return `Hint ${Math.min(hintLevel + 1, 3)}/3: ${h}`;
  };

  const ask = async (q: string) => {
    if (!q.trim() || loading) return;
    const next: Msg[] = [...msgs, { role: "user", text: q }];
    setMsgs(next); setText("");
    if (offline) { setMsgs([...next, { role: "assistant", text: localHint(), offline: true }]); return; }
    setLoading(true);
    try {
      const r = await fetch("/api/assistant", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: { title: task.title, prompt: task.prompt }, code, error: lastError, messages: next.filter((m) => !m.offline).slice(1) }),
      });
      const data = await r.json().catch(() => ({}));
      if (data.reply) setMsgs([...next, { role: "assistant", text: data.reply }]);
      else if (data.offline) { setOffline(true); setMsgs([...next, { role: "assistant", text: (data.error ? data.error + "\n\n" : "") + localHint(), offline: true }]); }
      else setMsgs([...next, { role: "assistant", text: data.error ?? "تعذّر الرد الآن. جرّب «تلميح» بدلًا من ذلك." }]);
    } catch {
      setOffline(true); setMsgs([...next, { role: "assistant", text: localHint(), offline: true }]);
    } finally { setLoading(false); }
  };

  return (
    <Card className="flex h-[640px] flex-col overflow-hidden xl:sticky xl:top-24">
      <div className="border-b border-line p-4">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-primary-2 text-white"><Bot className="size-4" /></span>
          <div className="flex-1">
            <div className="text-[14px] font-semibold text-ink">مساعد الاختبار</div>
            <div className="text-[11px] text-muted">{offline ? "وضع التلميحات الجاهزة" : "مدعوم بالذكاء الاصطناعي · تلميحات فقط"}</div>
          </div>
          <Badge tone="risk"><Ban className="size-3" /> لا حلول</Badge>
        </div>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {msgs.map((m, i) => (
          <div key={i} dir="auto" className={cn("max-w-[92%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed",
            m.role === "user" ? "mr-auto rounded-bl-md bg-primary text-white dark:text-[#0a0e23]" : "rounded-br-md bg-surface-2 text-ink")}>
            {m.offline && <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-warn"><Lightbulb className="size-3" /> تلميح جاهز</div>}
            <p dir="auto">{m.text}</p>
          </div>
        ))}
        {loading && <div className="flex items-center gap-2 text-[12px] text-muted"><Loader2 className="size-3.5 animate-spin" /> يفكّر…</div>}
        <div ref={end} />
      </div>
      <div className="border-t border-line p-3">
        <div className="mb-2 flex flex-wrap gap-1">
          {["أعطني تلميحًا", "ما معنى الخطأ؟", "هل طريقتي صحيحة؟"].map((s) => (
            <button key={s} onClick={() => ask(s)} className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted hover:border-primary/40 hover:text-ink">{s}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); ask(text); }} className="flex items-center gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="اسأل المساعد…" aria-label="رسالة إلى المساعد" dir="auto"
            className="h-10 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-[13px] text-ink placeholder:text-faint focus:border-primary focus:outline-none" />
          <button aria-label="إرسال" disabled={loading} className="grid size-10 place-items-center rounded-xl bg-primary text-white disabled:opacity-50 dark:text-[#0a0e23]"><Send className="size-4 -scale-x-100" /></button>
        </form>
      </div>
    </Card>
  );
}

export function BackToCourse({ courseId }: { courseId: string }) {
  return <Link href={`/student/learn/${courseId}`} className="mb-3 inline-flex items-center gap-1 text-[13px] text-muted hover:text-ink"><ArrowRight className="size-3.5" /> العودة للكورس</Link>;
}
