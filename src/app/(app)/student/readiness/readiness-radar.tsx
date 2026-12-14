"use client";

import { useState } from "react";
import { Radar } from "@/components/charts";
import { cn } from "@/lib/utils";

export function TwinRadar({ axes, now, prev, independent }: { axes: string[]; now: number[]; prev: number[]; independent: (number | null)[] }) {
  const [mode, setMode] = useState<"time" | "ai">("time");
  const indep = independent.map((v, i) => v ?? now[i]);
  const compare = mode === "time" ? prev : indep;
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-xl border border-line bg-surface-2 p-1 text-[13px]">
          <button onClick={() => setMode("time")} className={cn("rounded-lg px-3 py-1.5", mode === "time" ? "bg-surface font-semibold text-ink shadow-soft" : "text-muted")}>مقارنة بالزمن</button>
          <button onClick={() => setMode("ai")} className={cn("rounded-lg px-3 py-1.5", mode === "ai" ? "bg-surface font-semibold text-ink shadow-soft" : "text-muted")}>المرجّح مقابل المستقل</button>
        </div>
        <div className="flex items-center gap-4 text-[12px] text-muted">
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-5 rounded bg-primary" /> المستوى المرجّح الآن</span>
          <span className="flex items-center gap-1.5"><span className="h-0.5 w-5 border-t-2 border-dashed border-faint" /> {mode === "time" ? "قبل 30 يومًا" : "أداء مستقل فقط"}</span>
        </div>
      </div>
      <div className="twin-glow relative flex justify-center rounded-3xl py-4">
        <Radar size={460} axes={axes} series={[
          { label: "الآن", values: now, color: "var(--primary)", fill: true },
          { label: mode === "time" ? "قبل 30 يومًا" : "مستقل", values: compare, color: "var(--faint)", dashed: true },
        ]} />
      </div>
      {mode === "ai" && (
        <p className="mt-2 text-center text-[12px] text-muted">المهارات التي لا توجد لها نقطة تحقق مستقلة تُرسم على المستوى المرجّح نفسه، وتُعلَّم في القائمة بـ«لا نقطة تحقق».</p>
      )}
    </div>
  );
}
