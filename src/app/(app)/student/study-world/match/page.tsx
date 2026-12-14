import { PageHeader } from "@/components/ui";
import StudyMatch from "@/components/world/StudyMatch";

export const metadata = { title: "زميل من مقررك — مسلك" };

export default function MatchPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="ذاكر حول العالم" title="زميل من مقررك أو تخصصك" subtitle="عبّئ بطاقتك، ونقترح لك زملاء يذاكرون نفس موادك في أوقات تناسبك." />
      <StudyMatch />
    </div>
  );
}
