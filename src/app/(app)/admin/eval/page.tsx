import { PageHeader } from "@/components/ui";
import { EvalRuns } from "./eval-runs";

export const metadata = { title: "تقييم غرفة الدراسة — مسلك" };

export default function EvalPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="تقييم غرفة الدراسة" subtitle="تسجيلات حقيقية من الفريق: ما فعله الطالب فعلًا مقابل ما قررته الغرفة، مقارنةً بأهداف خطة المشروع." />
      <EvalRuns />
    </div>
  );
}
