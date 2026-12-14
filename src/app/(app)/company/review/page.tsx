import { PageHeader, Badge } from "@/components/ui";
import { ReviewFlow } from "./review-flow";

export default function ReviewPage() {
  return (
    <div>
      <PageHeader eyebrow="لوحة المبيعات · فريق من 4" title="مراجعة التسليم" subtitle="راجعوا المخرجات مقابل شروط القبول، ثم اقبلوا المرحلة أو اطلبوا تعديلًا."
        actions={<Badge tone="evidence">اجتاز فحص المرشد</Badge>} />
      <ReviewFlow />
    </div>
  );
}
