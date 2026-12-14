"use client";

import { Lock, Sparkles, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui";
import { PLANS } from "@/lib/pricing";
import { sar } from "@/lib/utils";

/** Shown in place of paid content when the visitor has no (demo) subscription. */
export function Paywall({ what = "هذا الدرس", compact }: { what?: string; compact?: boolean }) {
  const monthly = PLANS.find((p) => p.id === "monthly")!;
  return (
    <div className={`relative overflow-hidden rounded-card border border-primary/30 bg-surface ${compact ? "p-5" : "p-8"}`}>
      <div className="twin-glow pointer-events-none absolute -left-20 -top-24 size-72" />
      <div className="relative flex flex-col items-center text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary"><Lock className="size-6" /></span>
        <h3 className="mt-4 text-lg font-bold text-ink">{what} ضمن الاشتراك</h3>
        <p className="mt-1 max-w-md text-[14px] text-muted">
          الدرس الأول من كل كورس مجاني. اشترك لتكمل كل الدروس والكويزات والاختبارات العملية مع المساعد الذكي.
        </p>
        <div className="mt-4 flex items-baseline gap-1">
          <span className="text-[13px] text-muted">يبدأ من</span>
          <span className="num text-2xl font-bold text-ink">{sar(monthly.price)}</span>
          <span className="text-[13px] text-muted">{monthly.period}</span>
        </div>
        <Button href="/student/subscription" size="lg" className="mt-4"><Sparkles className="size-4" /> اختر خطتك <ArrowLeft className="size-4" /></Button>
      </div>
    </div>
  );
}
