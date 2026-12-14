"use client";

import { useState } from "react";
import { Bot, Send, Ban, Lightbulb, Bug, BookOpen, ScanSearch, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

export type Mode = "explain" | "hint" | "debug" | "review" | "next";

export const MODES: { id: Mode; label: string; icon: typeof Bot }[] = [
  { id: "explain", label: "اشرح", icon: BookOpen },
  { id: "hint", label: "تلميح", icon: Lightbulb },
  { id: "debug", label: "تصحيح الأخطاء", icon: Bug },
  { id: "review", label: "راجع طريقتي", icon: ScanSearch },
  { id: "next", label: "ماذا أتعلم بعدها؟", icon: GraduationCap },
];

export interface Msg { from: "me" | "ai"; text: string; mode?: Mode; level?: number; refused?: boolean }

const SOLUTION_ASK = /(الحل|حل كامل|اكتب.*الاستعلام|أعطني.*الكود|solve|full)/;

function reply(mode: Mode, q: string, level: number): Msg {
  if (SOLUTION_ASK.test(q))
    return { from: "ai", refused: true, text: "لا أستطيع كتابة الحل في بيئة التقييم الآمنة، لكن أستطيع مساعدتك للوصول إليه. جرّبي وضع «تلميح» وسأبدأ بأخف مستوى." };
  if (/(نخلة|عميل|الشركة|بيانات حقيقية)/.test(q))
    return { from: "ai", refused: true, text: "لا أشارك معلومات عن شركات أو مشاريع خارج هذا التحدي. البيانات هنا تدريبية بالكامل." };
  switch (mode) {
    case "explain":
      return { from: "ai", mode, text: "LEFT JOIN يُبقي كل صفوف الجدول الأيسر حتى لو لم يوجد لها مقابل، بينما INNER JOIN يُبقي المتطابق فقط. في تقرير مبيعات، أي منهما يناسب إذا أردتِ ظهور الفرع حتى في شهر بلا مبيعات؟" };
    case "hint":
      return level === 1
        ? { from: "ai", mode, level, text: "تلميح (مستوى 1): تحققي من عدد الصفوف بعد كل JOIN. إذا زاد العدد عن المتوقع، فالربط يكرر الصفوف." }
        : level === 2
          ? { from: "ai", mode, level, text: "تلميح (مستوى 2): اجمعي order_items على مستوى الطلب أولًا داخل CTE، ثم اربطي النتيجة بجدول orders." }
          : { from: "ai", mode, level, text: "تلميح (مستوى 3): استخدمي WITH order_totals AS (SELECT order_id, SUM(qty*price) …) ثم اربطيه بـ orders وbranches. هذا أعلى مستوى تلميح، وسيُذكر في سياق الدليل." };
    case "debug":
      return { from: "ai", mode, text: "الخطأ «column must appear in the GROUP BY clause» يعني أن عمودًا في SELECT ليس داخل دالة تجميع ولا في GROUP BY. راجعي عمود month." };
    case "review":
      return { from: "ai", mode, text: "طريقتك سليمة في الربط، لكنك تستبعدين المرتجعات بعد التجميع. فكّري: هل يغيّر ذلك متوسط السلة؟" };
    case "next":
      return { from: "ai", mode, text: "بعد هذا التحدي: دوال النوافذ (Window Functions) — أول قدرة ناقصة في ملفك في SQL." };
  }
}

export function Assistant({ onLog }: { onLog: (m: Msg) => void }) {
  const [mode, setMode] = useState<Mode>("hint");
  const [level, setLevel] = useState(1);
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "ai", text: "أنا المساعد الداخلي لهذا التقييم. أستطيع الشرح والتلميح وتصحيح الأخطاء ومراجعة طريقتك. لا أكتب الحل، وكل تفاعل يُسجَّل ويظهر كسياق في ملفك." },
  ]);

  const send = (q: string) => {
    if (!q.trim()) return;
    const me: Msg = { from: "me", text: q, mode };
    const ai = reply(mode, q, level);
    setMsgs((m) => [...m, me, ai]);
    onLog({ ...ai, text: q, mode: ai.refused ? undefined : mode });
    if (mode === "hint" && !ai.refused) setLevel((l) => Math.min(3, l + 1));
    setText("");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line p-4">
        <div className="flex items-center gap-2">
          <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-primary-2 text-white"><Bot className="size-4" /></span>
          <div>
            <div className="text-[14px] font-semibold text-ink">المساعد الذكي</div>
            <div className="text-[11px] text-muted">صلاحيات محدودة · مسجَّل</div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1">
          {MODES.map((m) => (
            <button key={m.id} onClick={() => setMode(m.id)}
              className={cn("flex items-center gap-1 rounded-lg px-2 py-1 text-[12px] transition", mode === m.id ? "bg-primary text-white dark:text-[#0a0e23]" : "bg-surface-2 text-muted hover:text-ink")}>
              <m.icon className="size-3.5" /> {m.label}
            </button>
          ))}
          <span className="flex items-center gap-1 rounded-lg border border-dashed border-risk/40 px-2 py-1 text-[12px] text-risk/80" title="غير متاح في بيئة التقييم الآمنة"><Ban className="size-3.5" /> الحل الكامل</span>
        </div>
        {mode === "hint" && (
          <div className="mt-3 flex items-center gap-2 text-[12px] text-muted">
            مستوى التلميح التالي:
            {[1, 2, 3].map((l) => <span key={l} className={cn("num grid size-5 place-items-center rounded-md text-[11px]", l <= level ? "bg-primary-soft font-bold text-primary-ink" : "bg-surface-2")}>{l}</span>)}
          </div>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {msgs.map((m, i) => (
          <div key={i} className={cn("max-w-[92%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed",
            m.from === "me" ? "mr-auto rounded-bl-md bg-primary text-white dark:text-[#0a0e23]" :
              m.refused ? "rounded-br-md border border-risk/25 bg-risk-soft text-ink" : "rounded-br-md bg-surface-2 text-ink")}>
            {m.refused && <div className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-risk"><Ban className="size-3" /> طلب غير متاح</div>}
            {m.text}
          </div>
        ))}
      </div>

      <div className="border-t border-line p-3">
        <div className="mb-2 flex flex-wrap gap-1">
          {["أعطني الحل الكامل", "لماذا يتكرر عدد الصفوف؟", "ما الفرق بين LEFT وINNER JOIN؟"].map((s) => (
            <button key={s} onClick={() => send(s)} className="rounded-full border border-line px-2.5 py-1 text-[11px] text-muted hover:border-primary/40 hover:text-ink">{s}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-center gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="اسألي المساعد…" aria-label="رسالة إلى المساعد"
            className="h-10 flex-1 rounded-xl border border-line bg-surface-2 px-3 text-[13px] text-ink placeholder:text-faint focus:border-primary focus:outline-none" />
          <button aria-label="إرسال" className="grid size-10 place-items-center rounded-xl bg-primary text-white dark:text-[#0a0e23]"><Send className="size-4 -scale-x-100" /></button>
        </form>
      </div>
    </div>
  );
}
