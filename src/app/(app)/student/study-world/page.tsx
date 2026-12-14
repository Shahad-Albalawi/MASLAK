import { PageHeader } from "@/components/ui";
import WorldHub from "@/components/world/WorldHub";

export const metadata = { title: "ذاكر حول العالم — مسلك" };

export default function StudyWorldPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader
        title="ذاكر حول العالم"
        subtitle="سافر بساعات مذاكرتك، وذاكر مع طلاب من دول أخرى، واعثر على زملاء من مقررك وتخصصك."
      />
      <WorldHub />
    </div>
  );
}
