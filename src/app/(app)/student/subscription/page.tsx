import { PageHeader } from "@/components/ui";
import { Plans } from "./plans";

export default function SubscriptionPage() {
  return (
    <div>
      <PageHeader
        title="الاشتراك"
        subtitle="تعلّم بالاشتراك الشهري أو اشترِ مسارًا كاملًا. ملف المهارات وسوق المشاريع مجانيان دائمًا."
      />
      <Plans />
    </div>
  );
}
