import { Check, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export const JOURNEY = [
  { phase: "تعلّم وأثبت", steps: ["تعلّم", "تدرّب", "تقييم آمن", "ملف مثبت بالأدلة"] },
  { phase: "اعرف موقعك", steps: ["مؤشر الجاهزية", "محاكاة"] },
  { phase: "اعمل", steps: ["مطابقة ذكية", "تكوين فريق", "مشروع حقيقي"] },
  { phase: "اكسب وتطوّر", steps: ["اكسب", "تقييم", "تحديث المهارات"] },
];

/** Compact 12-step journey grouped into 4 phases — no horizontal scrolling. */
export function JourneyRail({ current, cycle }: { current: string; cycle: number }) {
  const flat = JOURNEY.flatMap((p) => p.steps);
  const idx = flat.indexOf(current);
  let k = -1;
  return (
    <div className="rounded-card border border-line bg-surface p-4 shadow-soft md:p-5">
      <div className="mb-3 flex items-center justify-between text-[13px]">
        <span className="font-semibold text-ink">رحلتك · الدورة <span className="num">{cycle}</span></span>
        <span className="flex items-center gap-1 text-muted"><RotateCcw className="size-3.5" /> كل تقييم يحدّث مؤشر جاهزيتك</span>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {JOURNEY.map((p) => (
          <div key={p.phase}>
            <div className="mb-2 text-[11px] font-medium text-faint">{p.phase}</div>
            <div className="flex gap-1">
              {p.steps.map((s) => {
                k++;
                const done = k < idx, on = k === idx;
                return (
                  <div key={s} className="min-w-0 flex-1" title={s}>
                    <div className={cn("h-1.5 rounded-full", done ? "bg-primary" : on ? "bg-gradient-to-l from-primary to-primary-2" : "bg-surface-2")} />
                    <div className={cn("mt-1.5 flex items-center gap-1 truncate text-[11px]", on ? "font-semibold text-primary-ink" : done ? "text-muted" : "text-faint")}>
                      {done && <Check className="size-3 shrink-0 text-primary" />}
                      {on && <span className="pulse-dot size-1.5 shrink-0 rounded-full bg-primary" />}
                      <span className="truncate">{s}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
