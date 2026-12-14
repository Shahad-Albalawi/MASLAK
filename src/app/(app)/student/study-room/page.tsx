import { PageHeader } from "@/components/ui";
import StudyRoom from "@/components/StudyRoom";
import JourneyStrip from "@/components/world/JourneyStrip";

export const metadata = { title: "غرفة الدراسة — مسلك" };

export default function StudyRoomPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="غرفة الدراسة"
        subtitle="ذاكر وأنت تعرف كيف تذاكر فعلًا: وقت التركيز، الجوال، والتعب. كلها تقديرات تبقى لك."
      />
      <JourneyStrip />
      <StudyRoom />
    </div>
  );
}
