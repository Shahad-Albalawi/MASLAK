import { PageHeader } from "@/components/ui";
import StudyTravel from "@/components/world/StudyTravel";

export const metadata = { title: "سفر المذاكرة — مسلك" };

export default function StudyTravelPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        eyebrow="ذاكر حول العالم"
        title="سفر المذاكرة"
        subtitle="اختر مدينتك ووجهتك في أي مكان في العالم. وقت تركيزك الحقيقي هو تذكرة سفرك."
      />
      <StudyTravel />
    </div>
  );
}
