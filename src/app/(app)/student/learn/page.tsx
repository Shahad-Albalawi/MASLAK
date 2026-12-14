import { PlayCircle, ListChecks, Bot, Info } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { CourseCards, TrackProgress } from "./course-cards";
import { STATS_DATE } from "@/lib/courses";
import { formatDate } from "@/lib/utils";

export default function LearnPage() {
  return (
    <div>
      <PageHeader
        eyebrow="تحليل البيانات باستخدام Python"
        title="مسار التعلّم"
        subtitle="ستة كورسات. الدرس الأول من كل كورس مجاني."
        actions={<TrackProgress />}
      />
      <ol className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-2 text-[13px] text-muted">
        {[
          { i: PlayCircle, t: "شاهد الدرس" },
          { i: ListChecks, t: "اجتز الكويز (⁦70%⁩)" },
          { i: Bot, t: "الاختبار العملي مع المساعد" },
        ].map((s, k) => (
          <li key={s.t} className="flex items-center gap-2">
            {k > 0 && <span aria-hidden className="h-px w-5 bg-line" />}
            <span className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-ink"><s.i className="size-4 text-primary" />{s.t}</span>
          </li>
        ))}
      </ol>
      <CourseCards />
      <p className="mt-6 flex items-center gap-1.5 text-[12px] text-muted">
        <Info className="size-3.5 shrink-0" />
        نسخة أولية: الدروس سلاسل مختارة من يوتيوب، وتُستبدل لاحقًا بكورسات مسلك الأصلية (<Link href="/student/subscription" className="text-primary hover:underline">الاشتراك</Link>). كل الفيديوهات من القنوات الرسمية لأصحابها ومعروضة عبر مشغّل يوتيوب. المشاهدات والإعجابات كما كانت في {formatDate(STATS_DATE)}.
      </p>
    </div>
  );
}
