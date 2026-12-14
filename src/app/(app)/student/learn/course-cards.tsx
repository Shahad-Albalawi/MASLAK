"use client";

import Link from "next/link";
import Image from "next/image";
import { PlayCircle, Clock, Check, Languages, Eye, ThumbsUp, ArrowLeft, Lock } from "lucide-react";
import { Card, Badge, Progress } from "@/components/ui";
import { COURSES } from "@/lib/courses";
import { useProgress, lessonDone } from "@/lib/progress";
import { cn } from "@/lib/utils";

export const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));

export function CourseCards() {
  const { progress, subscribed } = useProgress();
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {COURSES.map((c, i) => {
        const done = c.lessons.filter((l) => lessonDone(progress, l.videoId)).length;
        const minutes = c.lessons.reduce((a, l) => a + l.minutes, 0);
        const views = c.lessons.reduce((a, l) => a + l.views, 0);
        const likes = c.lessons.reduce((a, l) => a + l.likes, 0);
        const next = c.lessons.find((l) => !lessonDone(progress, l.videoId)) ?? c.lessons[0];
        const complete = done === c.lessons.length;
        return (
          <Link key={c.id} href={`/student/learn/${c.id}`} className="group">
            <Card className="flex h-full flex-col overflow-hidden transition group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-float">
              <div className="relative aspect-video overflow-hidden bg-surface-2">
                <Image src={`https://i.ytimg.com/vi/${c.lessons[0].videoId}/hqdefault.jpg`} alt="" fill sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0e23]/85 via-[#0a0e23]/20 to-transparent" />
                <span className="num absolute right-3 top-3 grid size-8 place-items-center rounded-lg bg-white/90 text-[13px] font-bold text-[#0a0e23]">{i + 1}</span>
                {complete ? <span className="absolute left-3 top-3 flex items-center gap-1 rounded-lg bg-evidence px-2 py-1 text-[12px] font-semibold text-white"><Check className="size-3.5" /> مكتمل</span>
                  : !subscribed && <span className="absolute left-3 top-3 flex items-center gap-1 rounded-lg bg-[#0a0e23]/80 px-2 py-1 text-[12px] font-medium text-white backdrop-blur"><Lock className="size-3" /> الدرس الأول مجاني</span>}
                <div className="absolute inset-x-3 bottom-3 flex items-end justify-between text-white">
                  <div>
                    <div className="text-[12px] text-white/75">{c.channel}</div>
                    <div className="text-lg font-bold leading-snug">{c.title}</div>
                  </div>
                  <PlayCircle className="size-9 shrink-0 opacity-90 transition group-hover:scale-110" />
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-[13px] leading-relaxed text-muted">{c.why}</p>
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-muted">
                  <span className="flex items-center gap-1"><PlayCircle className="size-3.5" /><span className="num">{c.lessons.length}</span> دروس</span>
                  <span className="flex items-center gap-1"><Clock className="size-3.5" /><span className="num">{minutes}</span> دقيقة</span>
                  <span className="flex items-center gap-1"><Languages className="size-3.5" />{c.lang === "ar" ? "عربي" : "إنجليزي"}</span>
                  <span className="flex items-center gap-1"><Eye className="size-3.5" /><span className="num">{compact(views)}</span></span>
                  <span className="flex items-center gap-1"><ThumbsUp className="size-3.5" /><span className="num">{compact(likes)}</span></span>
                </div>
                <div className="mt-auto pt-4">
                  <div className="mb-1.5 flex justify-between text-[12px]">
                    <span className="text-muted">{done ? "التقدم" : "لم تبدأ بعد"}</span>
                    <span className="num font-semibold text-ink">{done}/{c.lessons.length}</span>
                  </div>
                  <Progress value={(done / c.lessons.length) * 100} tone={complete ? "evidence" : "primary"} />
                  <div className={cn("mt-3 flex items-center gap-1 text-[13px] font-medium", complete ? "text-evidence" : "text-primary")}>
                    {complete ? "راجع الكورس" : done ? `أكمل: ${next.title}` : "ابدأ الكورس"} <ArrowLeft className="size-3.5" />
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}

export function TrackProgress() {
  const { progress } = useProgress();
  const all = COURSES.flatMap((c) => c.lessons);
  const done = all.filter((l) => lessonDone(progress, l.videoId)).length;
  return (
    <div className="w-60">
      <div className="mb-1 flex justify-between text-[12px] text-muted"><span>تقدمك في المسار</span><span className="num">{done}/{all.length}</span></div>
      <Progress value={(done / all.length) * 100} />
      <Badge className="mt-2">يُحفظ في هذا المتصفح</Badge>
    </div>
  );
}
