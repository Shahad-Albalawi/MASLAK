import { notFound } from "next/navigation";
import { Badge, PageHeader } from "@/components/ui";
import { COURSES } from "@/lib/courses";
import { CoursePlayer } from "./course-player";

export function generateStaticParams() {
  return COURSES.map((c) => ({ courseId: c.id }));
}

export default async function CoursePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const course = COURSES.find((c) => c.id === courseId);
  if (!course) notFound();
  const n = COURSES.indexOf(course) + 1;
  return (
    <div>
      <PageHeader
        eyebrow={`الكورس ${n} من ${COURSES.length} · ${course.channel}`}
        title={course.title}
        subtitle={course.why}
        actions={<Badge tone="primary">{course.lang === "ar" ? "الشرح بالعربي" : "الشرح بالإنجليزي"}</Badge>}
      />
      <CoursePlayer course={course} />
    </div>
  );
}
