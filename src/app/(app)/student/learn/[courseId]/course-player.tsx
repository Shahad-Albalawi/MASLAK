"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, PlayCircle, ListChecks, Eye, ThumbsUp, Clock, ExternalLink, ArrowRight, ArrowLeft, Lock, Circle } from "lucide-react";
import { Card, Badge, Button, Progress } from "@/components/ui";
import { YouTubePlayer } from "@/components/youtube-player";
import { Quiz } from "@/components/quiz";
import { Paywall } from "@/components/paywall";
import { FREE_LESSONS_PER_COURSE } from "@/lib/pricing";
import { quizFor } from "@/lib/quizzes";
import { compact } from "../course-cards";
import type { Course } from "@/lib/courses";
import { useProgress, lessonDone } from "@/lib/progress";
import { cn, formatDate } from "@/lib/utils";

export function CoursePlayer({ course }: { course: Course }) {
  const { progress, subscribed, markWatched, saveQuiz } = useProgress();
  const isLocked = (i: number) => !subscribed && i >= FREE_LESSONS_PER_COURSE;
  const firstOpen = course.lessons.findIndex((l) => !lessonDone(progress, l.videoId));
  const [idx, setIdx] = useState(Math.max(0, firstOpen));
  const lesson = course.lessons[idx];
  const watched = !!progress.watched[lesson.videoId];
  const done = course.lessons.filter((l) => lessonDone(progress, l.videoId)).length;
  const allDone = done === course.lessons.length;
  const locked = isLocked(idx);

  const go = (i: number) => { setIdx(i); window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <div className="min-w-0 space-y-5">
        {locked ? <Paywall /> : <YouTubePlayer key={lesson.videoId} videoId={lesson.videoId} title={lesson.original} onEnded={() => markWatched(lesson.videoId)} />}

        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[12px] text-muted">الدرس <span className="num">{idx + 1}</span> من <span className="num">{course.lessons.length}</span></div>
              <h2 className="mt-0.5 text-xl font-bold text-ink">{lesson.title}</h2>
              <div className="ltr mt-1 max-w-full truncate text-[13px] text-muted">{lesson.original}</div>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" disabled={idx === 0} onClick={() => go(idx - 1)}><ArrowRight className="size-4" /> السابق</Button>
              <Button variant="secondary" size="sm" disabled={idx === course.lessons.length - 1} onClick={() => go(idx + 1)}>التالي <ArrowLeft className="size-4" /></Button>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted">
            <a href={course.channelUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-medium text-ink hover:text-primary">{course.channel} <ExternalLink className="size-3" /></a>
            <span className="flex items-center gap-1"><Clock className="size-3.5" /><span className="num">{lesson.minutes}</span> دقيقة</span>
            <span className="flex items-center gap-1"><Eye className="size-3.5" /><span className="num">{compact(lesson.views)}</span> مشاهدة</span>
            <span className="flex items-center gap-1"><ThumbsUp className="size-3.5" /><span className="num">{compact(lesson.likes)}</span> إعجاب</span>
            <span>{formatDate(lesson.published)}</span>
          </div>
        </Card>

        {/* Quiz gate */}
        {!locked && <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div className="flex items-center gap-2 font-semibold text-ink"><ListChecks className="size-5 text-primary" /> كويز الدرس <Badge>English</Badge></div>
            {lessonDone(progress, lesson.videoId)
              ? <div className="flex items-center gap-2">
                  <Badge tone="evidence"><Check className="size-3.5" /> اجتزت الكويز · <span className="num">{progress.quiz[lesson.videoId].score}/{progress.quiz[lesson.videoId].total}</span></Badge>
                  {idx < course.lessons.length - 1 && <Button size="sm" onClick={() => go(idx + 1)}>الدرس التالي <ArrowLeft className="size-4" /></Button>}
                </div>
              : !watched && <Button size="sm" variant="secondary" onClick={() => markWatched(lesson.videoId)}>شاهدت الدرس</Button>}
          </div>
          {watched ? (
            <Quiz key={lesson.videoId} id={lesson.videoId} questions={quizFor(lesson.videoId)} onFinish={(score, total) => saveQuiz(lesson.videoId, score, total)} />
          ) : (
            <div className="flex items-center gap-3 p-5 text-[14px] text-muted">
              <Lock className="size-4 shrink-0" /> يُفتح الكويز عند انتهاء الفيديو، أو اضغط «شاهدت الدرس» إذا شاهدته من قبل.
            </div>
          )}
        </Card>}
      </div>

      <div className="space-y-4 xl:sticky xl:top-24 xl:self-start">
        <Card className="overflow-hidden">
          <div className="border-b border-line p-4">
            <div className="flex items-center justify-between text-[13px]"><span className="font-semibold text-ink">الدروس</span><span className="num text-muted">{done}/{course.lessons.length}</span></div>
            <Progress value={(done / course.lessons.length) * 100} className="mt-2" tone={allDone ? "evidence" : "primary"} />
          </div>
          <ol className="max-h-[60vh] overflow-y-auto p-2">
            {course.lessons.map((l, i) => {
              const d = lessonDone(progress, l.videoId), w = !!progress.watched[l.videoId], on = i === idx;
              return (
                <li key={l.videoId}>
                  <button onClick={() => go(i)} className={cn("flex w-full items-center gap-3 rounded-xl p-2.5 text-right transition", on ? "bg-primary-soft" : "hover:bg-surface-2")}>
                    <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[12px]",
                      d ? "bg-evidence text-white" : on ? "bg-primary text-white dark:text-[#0a0e23]" : "bg-surface-2 text-muted")}>
                      {d ? <Check className="size-3.5" /> : isLocked(i) ? <Lock className="size-3" /> : on ? <PlayCircle className="size-3.5" /> : <span className="num">{i + 1}</span>}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate text-[13px]", on ? "font-semibold text-primary-ink" : "text-ink")}>{l.title}</span>
                      <span className="flex items-center gap-1.5 text-[11px] text-muted">
                        <span className="num">{l.minutes}</span> د
                        {i < FREE_LESSONS_PER_COURSE && !subscribed && <span className="font-medium text-evidence">· مجاني</span>}
                        {w && !d && <><Circle className="size-1.5 fill-current" /> بانتظار الكويز</>}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </Card>
        <Card className={cn("p-4", allDone && "border-evidence/40 bg-evidence-soft/40")}>
          <div className="text-[14px] font-semibold text-ink">الاختبار العملي</div>
          <p className="mt-1 text-[12px] text-muted">{allDone ? "أكملت كل الدروس — الاختبار العملي متاح." : subscribed ? "يُفتح بعد إكمال كل دروس الكورس." : "ضمن الاشتراك، ويُفتح بعد إكمال كل دروس الكورس."}</p>
          <Button href={allDone ? `/student/learn/${course.id}/practical` : undefined} disabled={!allDone} size="sm" className="mt-3 w-full">
            {allDone ? "ابدأ الاختبار العملي" : <><Lock className="size-3.5" /> مقفل</>}
          </Button>
        </Card>
        <Link href="/student/learn" className="flex items-center gap-1 text-[13px] text-muted hover:text-ink"><ArrowRight className="size-3.5" /> كل الكورسات</Link>
      </div>
    </div>
  );
}
