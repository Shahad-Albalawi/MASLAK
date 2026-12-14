import { notFound } from "next/navigation";
import { Badge, PageHeader } from "@/components/ui";
import { COURSES } from "@/lib/courses";
import { practicalFor, PRACTICALS } from "@/lib/practicals";
import { PracticalRunner, BackToCourse } from "./practical-runner";

export function generateStaticParams() {
  return PRACTICALS.map((p) => ({ courseId: p.courseId }));
}

export default async function PracticalPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const course = COURSES.find((c) => c.id === courseId);
  const practical = practicalFor(courseId);
  if (!course || !practical) notFound();
  return (
    <div>
      <BackToCourse courseId={course.id} />
      <PageHeader
        eyebrow={`الاختبار العملي · ${course.title}`}
        title={<span dir="ltr">{practical.title}</span>}
        subtitle={<span dir="ltr" className="block text-left">{practical.intro}</span>}
        actions={<><Badge tone="primary">{practical.runtime === "sql" ? "SQL" : "Python"}</Badge><Badge>English</Badge></>}
      />
      <PracticalRunner practical={practical} courseTitle={course.title} />
    </div>
  );
}
