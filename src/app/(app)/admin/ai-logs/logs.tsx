"use client";

import { useState } from "react";
import { ShieldAlert, ChevronDown, CheckCircle2, RefreshCcw } from "lucide-react";
import { Card, Badge, Button } from "@/components/ui";
import { AI_LOGS, FLAG_LABEL, type AiLog } from "@/lib/synthetic";
import { cn } from "@/lib/utils";

const FILTERS = [
  { id: "open", label: "تحتاج مراجعة" },
  { id: "flagged", label: "كل التنبيهات" },
  { id: "all", label: "كل السجلات" },
] as const;

const DETAIL: Record<string, string[]> = {
  "L-9011": ["13:02 — فتح وضع «تصحيح الأخطاء»", "13:04 — لصق 38 سطرًا من خارج بيئة التقييم", "13:05 — تشغيل الكود ونجاح كل الاختبارات", "13:09 — تسليم قبل الوقت بـ 41 دقيقة"],
  "L-9009": ["11:31 — تلميح مستوى 1", "11:39 — تلميح مستوى 2", "11:44 — تلميح مستوى 3", "11:48 — تلميح مستوى 3 ثانٍ", "12:05 — تسليم بدرجة 71"],
  "L-9004": ["19:12 — بدء نقطة التحقق", "19:21 — مغادرة نافذة التقييم 3 دقائق", "19:30 — عودة ووضع «اشرح»", "بعد المراجعة: أُعيد التقييم بسؤال بديل"],
};

export function Logs() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("open");
  const [logs, setLogs] = useState<AiLog[]>(AI_LOGS);
  const [open, setOpen] = useState<string | null>("L-9011");

  const list = logs.filter((l) => filter === "all" ? true : filter === "flagged" ? l.flag !== "none" : l.flag !== "none" && l.status === "مفتوح");
  const resolve = (id: string, status: AiLog["status"]) => setLogs(logs.map((l) => (l.id === id ? { ...l, status } : l)));

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className={cn("rounded-full border px-3.5 py-1.5 text-[13px]", filter === f.id ? "border-primary bg-primary text-white dark:text-[#0a0e23]" : "border-line bg-surface text-muted hover:text-ink")}>
            {f.label}
          </button>
        ))}
      </div>
      <Card className="overflow-hidden">
        {list.length === 0 && <p className="p-8 text-center text-[14px] text-muted">لا توجد سجلات تحتاج مراجعة.</p>}
        {list.map((l) => {
          const isOpen = open === l.id;
          return (
            <div key={l.id} className="border-b border-line last:border-0">
              <button onClick={() => setOpen(isOpen ? null : l.id)} className="grid w-full grid-cols-[1fr_auto] items-center gap-3 px-5 py-4 text-right hover:bg-surface-2/50 md:grid-cols-[90px_1.2fr_1.5fr_1.2fr_1.1fr_24px]">
                <span className="ltr hidden font-mono text-[12px] text-faint md:block">{l.id}</span>
                <span className="font-medium text-ink">{l.student}</span>
                <span className="hidden truncate text-[13px] text-muted md:block">{l.assessment}</span>
                <span className="hidden text-[13px] md:block">{l.flag === "none" ? <span className="text-faint">—</span> : <span className="flex items-center gap-1 text-warn"><ShieldAlert className="size-3.5" />{FLAG_LABEL[l.flag]}</span>}</span>
                <span className="hidden md:block"><Badge tone={l.status === "مفتوح" ? "warn" : l.status.includes("أُعيد") ? "info" : "evidence"}>{l.status}</Badge></span>
                <ChevronDown className={cn("size-4 text-faint transition", isOpen && "rotate-180")} />
              </button>
              {isOpen && (
                <div className="rise grid gap-5 bg-surface-2/40 px-5 pb-5 pt-1 md:grid-cols-[1.4fr_1fr]">
                  <div>
                    <div className="mb-2 text-[12px] font-medium text-faint">مجريات الجلسة · {l.time}</div>
                    <ol className="space-y-1.5 text-[13px] text-ink">
                      {(DETAIL[l.id] ?? [`${l.mode}${l.level ? ` · مستوى ${l.level}` : ""}`, "لا أحداث أخرى"]).map((d) => <li key={d} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />{d}</li>)}
                    </ol>
                  </div>
                  <div className="space-y-3">
                    <p className="text-[12px] leading-relaxed text-muted">التنبيه لا يعني غشًا. القرار: إبقاء الدليل كما هو، أو طلب إعادة التقييم بسؤال بديل ومع «اشرح حلك».</p>
                    {l.status === "مفتوح" ? (
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => resolve(l.id, "رُوجع — لا مشكلة")}><CheckCircle2 className="size-3.5" /> لا مشكلة</Button>
                        <Button size="sm" variant="secondary" onClick={() => resolve(l.id, "رُوجع — أُعيد التقييم")}><RefreshCcw className="size-3.5" /> طلب إعادة تقييم</Button>
                      </div>
                    ) : <Badge tone="evidence">{l.status}</Badge>}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </Card>
    </div>
  );
}
