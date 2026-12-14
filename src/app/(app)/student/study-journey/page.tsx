import { PageHeader } from "@/components/ui";
import StudyJourney from "@/components/StudyJourney";

export const metadata = { title: "رحلة المذاكرة — مسلك" };

export default function StudyJourneyPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="رحلة المذاكرة"
        subtitle="كل ساعة تركيز حقيقية في غرفة الدراسة تقرّبك من وجهتك. اختر مدينة، وذاكر لتصلها، واجمع أختامها في جواز مذاكرتك."
      />
      <StudyJourney />
    </div>
  );
}
