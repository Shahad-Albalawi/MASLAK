"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Sparkles, Gift, CreditCard, Info, X, Briefcase, Percent } from "lucide-react";
import { Card, Badge, Button } from "@/components/ui";
import { PLANS, FREE_FEATURES, type PlanId } from "@/lib/pricing";
import { PLATFORM_FEE } from "@/lib/data";
import { useProgress } from "@/lib/progress";
import { cn, formatDate, sar, pc } from "@/lib/utils";

const noop = () => () => {};

export function Plans() {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const { progress, subscribed, startSubscription, cancelSubscription } = useProgress();
  const [checkout, setCheckout] = useState<PlanId | null>(null);
  const current = progress.subscription;
  const plan = checkout ? PLANS.find((p) => p.id === checkout)! : null;

  return (
    <div className="space-y-6">
      {hydrated && subscribed && current && (
        <Card className="rise flex flex-wrap items-center gap-4 border-evidence/40 bg-evidence-soft/50 p-5">
          <span className="grid size-11 place-items-center rounded-xl bg-evidence text-white"><Check className="size-5" /></span>
          <div className="flex-1">
            <div className="font-semibold text-ink">أنت مشترك: {PLANS.find((p) => p.id === current.plan)?.name}</div>
            <div className="text-[13px] text-muted">منذ {formatDate(current.since.slice(0, 10))} · اشتراك تجريبي بدون دفع</div>
          </div>
          <Button variant="secondary" size="sm" onClick={cancelSubscription}>إلغاء الاشتراك التجريبي</Button>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="p-6">
          <div className="flex items-center gap-2 text-[14px] font-semibold text-ink"><Gift className="size-5 text-evidence" /> مجاني دائمًا</div>
          <div className="mt-4 text-3xl font-bold text-ink">0 <span className="text-[14px] font-normal text-muted">ر.س</span></div>
          <ul className="mt-5 space-y-2.5 text-[14px]">
            {FREE_FEATURES.map((f) => <li key={f} className="flex gap-2 text-ink"><Check className="mt-0.5 size-4 shrink-0 text-evidence" />{f}</li>)}
          </ul>
        </Card>

        {PLANS.map((p) => {
          const active = hydrated && current?.plan === p.id;
          return (
            <Card key={p.id} className={cn("relative p-6", p.highlight && "border-primary/50 ring-4 ring-primary-soft")}>
              {p.highlight && <Badge tone="primary" className="absolute left-5 top-5">الأكثر اختيارًا</Badge>}
              <div className="text-[14px] font-semibold text-ink">{p.name}</div>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="num text-3xl font-bold text-ink">{p.price}</span>
                <span className="text-[14px] text-muted">ر.س · {p.period}</span>
              </div>
              <div className="mt-1 text-[12px] text-muted">{p.note}</div>
              <ul className="mt-5 space-y-2.5 text-[14px]">
                {p.features.map((f) => <li key={f} className="flex gap-2 text-ink"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{f}</li>)}
              </ul>
              <Button className="mt-6 w-full" variant={p.highlight ? "primary" : "secondary"} disabled={active} onClick={() => setCheckout(p.id)}>
                {active ? "خطتك الحالية" : <><Sparkles className="size-4" /> اشترك</>}
              </Button>
            </Card>
          );
        })}
      </div>

      <Card className="grid gap-4 p-6 md:grid-cols-2">
        <div className="flex gap-3">
          <Briefcase className="mt-0.5 size-5 shrink-0 text-earn" />
          <div>
            <div className="font-semibold text-ink">اكسب من المشاريع</div>
            <p className="mt-1 text-[13px] text-muted">سوق المشاريع مجاني لكل الطلاب. حين تُقبل مرحلة من مشروع، تُصرف دفعتك مباشرة.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Percent className="mt-0.5 size-5 shrink-0 text-earn" />
          <div>
            <div className="font-semibold text-ink">عمولة المنصة <span className="num">{pc(PLATFORM_FEE * 100)}</span></div>
            <p className="mt-1 text-[13px] text-muted">تُخصم من كل دفعة مشروع مقابل المطابقة، والمرشد المراجِع، وحماية الدفعات، وحل النزاعات.</p>
          </div>
        </div>
      </Card>

      <p className="flex items-center gap-1.5 text-[12px] text-muted"><Info className="size-3.5" /> الأسعار تجريبية لهذه النسخة الأولية، ولا يتم أي دفع حقيقي.</p>

      {plan && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-[#0a0e23]/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="تأكيد الاشتراك">
          <div className="rise w-full max-w-md rounded-3xl border border-line bg-surface p-6 shadow-float">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-ink">تأكيد الاشتراك</h3>
              <button onClick={() => setCheckout(null)} aria-label="إغلاق" className="grid size-8 place-items-center rounded-lg text-muted hover:bg-surface-2"><X className="size-4" /></button>
            </div>
            <div className="mt-4 rounded-2xl bg-surface-2 p-4">
              <div className="flex justify-between text-[14px]"><span className="text-ink">{plan.name}</span><span className="num font-bold text-ink">{sar(plan.price)}</span></div>
              <div className="mt-1 text-[12px] text-muted">{plan.period} · {plan.note}</div>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-2xl border border-warn/30 bg-warn-soft p-3 text-[13px] text-ink">
              <CreditCard className="mt-0.5 size-4 shrink-0 text-warn" />
              <span>نسخة أولية: لا توجد بوابة دفع بعد. الضغط على «تفعيل» يفتح المحتوى في هذا المتصفح للتجربة فقط، بدون أي دفع.</span>
            </div>
            <div className="mt-5 flex gap-2">
              <Button className="flex-1" onClick={() => { startSubscription(plan.id); setCheckout(null); }}>تفعيل الاشتراك التجريبي</Button>
              <Button variant="secondary" onClick={() => setCheckout(null)}>إلغاء</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
