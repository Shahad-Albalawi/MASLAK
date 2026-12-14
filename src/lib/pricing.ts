// Business model. Two revenue streams:
// 1) Paid learning: monthly subscription or a one-time full-track purchase.
// 2) A commission on every paid company project (see PLATFORM_FEE in data.ts).
// Prices are sample values for the prototype — change them here only.

export type PlanId = "monthly" | "track";

export interface Plan {
  id: PlanId;
  name: string;
  price: number;
  period: string;
  note: string;
  features: string[];
  highlight?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: "monthly", name: "الاشتراك الشهري", price: 79, period: "شهريًا",
    note: "كل المسارات · إلغاء في أي وقت",
    features: ["كل كورسات المسارات الأربعة", "كويز بعد كل درس", "الاختبارات العملية مع المساعد الذكي", "تحديث ملف المهارات بعد كل تقييم"],
    highlight: true,
  },
  {
    id: "track", name: "شراء مسار كامل", price: 499, period: "دفعة واحدة",
    note: "وصول دائم لمسار واحد",
    features: ["كل كورسات المسار بلا انتهاء", "كويزات واختبارات عملية المسار", "المساعد الذكي في اختبارات المسار", "شهادة إتمام مرتبطة بالأدلة"],
  },
];

export const FREE_FEATURES = [
  "الدرس الأول من كل كورس",
  "ملف المهارات المثبت بالأدلة",
  "سوق المشاريع والتقديم عليها",
  "الأرباح من المشاريع (بعد عمولة المنصة)",
];

export const PRICES_ARE_SAMPLES = true;

/** Lessons at this index or later need a subscription. */
export const FREE_LESSONS_PER_COURSE = 1;
