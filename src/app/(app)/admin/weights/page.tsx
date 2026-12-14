import { PageHeader } from "@/components/ui";
import { WeightsEditor } from "./editor";

export default function WeightsPage() {
  return (
    <div>
      <PageHeader title="أوزان التقييم" subtitle="عدّلوا وزن كل نوع من الأدلة، وشاهدوا الأثر مباشرة قبل الاعتماد. التغيير لا يمس ملفات الطلاب في بيئة المحاكاة." />
      <WeightsEditor />
    </div>
  );
}
