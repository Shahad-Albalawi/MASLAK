// A signed-in student's real numbers, computed only from what she did on the site:
// lessons watched, quizzes passed, practical tests. No estimate is invented when there is no evidence.
import type { Course } from "./courses";

export type QuizResult = { score: number; total: number; at: string };
export type LearningProgress = { watched: Record<string, true>; quiz: Record<string, QuizResult>; practical: Record<string, QuizResult> };

export const PASS = 0.7; // same bar as the courses: 70% or more

export const SKILL_AR: Record<Course["skill"], string> = {
  python: "Python", pandas: "Pandas", sql: "SQL", viz: "تصوير البيانات", comm: "التواصل",
};

export type CourseStats = {
  id: string; title: string; skill: Course["skill"]; lessons: number;
  watched: number; passed: number;            // lessons watched / lessons with a passed quiz (and watched)
  quizAvg: number | null;                     // average best score of the quizzes taken, 0..1
  practical: QuizResult | null; practicalPassed: boolean;
  next: { videoId: string; title: string } | null;  // first lesson not done yet
};

const ratio = (q: QuizResult) => (q.total ? q.score / q.total : 0);

export function courseStats(p: LearningProgress, courses: Course[]): CourseStats[] {
  return courses.map((c) => {
    const ids = c.lessons.map((l) => l.videoId);
    const quizzes = ids.map((id) => p.quiz[id]).filter(Boolean) as QuizResult[];
    const done = (id: string) => !!p.watched[id] && !!p.quiz[id] && ratio(p.quiz[id]) >= PASS;
    const nextLesson = c.lessons.find((l) => !done(l.videoId));
    const practical = p.practical[c.id] ?? null;
    return {
      id: c.id, title: c.title, skill: c.skill, lessons: ids.length,
      watched: ids.filter((id) => p.watched[id]).length,
      passed: ids.filter(done).length,
      quizAvg: quizzes.length ? quizzes.reduce((a, q) => a + ratio(q), 0) / quizzes.length : null,
      practical, practicalPassed: !!practical && ratio(practical) >= PASS,
      next: nextLesson ? { videoId: nextLesson.videoId, title: nextLesson.title } : null,
    };
  });
}

/**
 * Track progress = finished steps / all steps, where a step is a lesson (watched + quiz passed)
 * or a course's practical test (passed). A plain count, so it can always be explained.
 */
export function trackProgress(stats: CourseStats[]) {
  const total = stats.reduce((a, s) => a + s.lessons + 1, 0);
  const done = stats.reduce((a, s) => a + s.passed + (s.practicalPassed ? 1 : 0), 0);
  return { done, total, share: total ? done / total : 0 };
}

export type Evidence = { kind: "quiz" | "practical"; course: string; skill: Course["skill"]; title: string; score: number; total: number; at: string; passed: boolean };

/** Every quiz and practical test she took, newest first: the evidence behind her numbers. */
export function evidence(p: LearningProgress, courses: Course[]): Evidence[] {
  const out: Evidence[] = [];
  for (const c of courses) {
    for (const l of c.lessons) {
      const q = p.quiz[l.videoId];
      if (q) out.push({ kind: "quiz", course: c.title, skill: c.skill, title: l.title, score: q.score, total: q.total, at: q.at, passed: ratio(q) >= PASS });
    }
    const pr = p.practical[c.id];
    if (pr) out.push({ kind: "practical", course: c.title, skill: c.skill, title: `الاختبار العملي: ${c.title}`, score: pr.score, total: pr.total, at: pr.at, passed: ratio(pr) >= PASS });
  }
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

/** Per skill: how much of its course is done, and the evidence count. Skills without any activity stay "no evidence yet". */
export function skillSummary(stats: CourseStats[], ev: Evidence[]) {
  const skills = [...new Set(stats.map((s) => s.skill))];
  return skills.map((skill) => {
    const cs = stats.filter((s) => s.skill === skill);
    const steps = cs.reduce((a, s) => a + s.lessons + 1, 0);
    const done = cs.reduce((a, s) => a + s.passed + (s.practicalPassed ? 1 : 0), 0);
    const items = ev.filter((e) => e.skill === skill);
    const scores = items.map((e) => e.score / (e.total || 1));
    return {
      skill, name: SKILL_AR[skill], done, steps, share: steps ? done / steps : 0,
      evidence: items.length, avg: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : null,
    };
  });
}
