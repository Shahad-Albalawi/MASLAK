import { test } from "node:test";
import assert from "node:assert/strict";
import { courseStats, trackProgress, evidence, skillSummary, type LearningProgress } from "./myLearning.ts";
import type { Course } from "./courses.ts";

const lesson = (id: string) => ({ videoId: id, title: `درس ${id}`, original: id, minutes: 5, views: 0, likes: 0, published: "2026-01-01" });
const courses = [
  { id: "c1", skill: "python", title: "أساسيات Python", channel: "", channelUrl: "", lang: "ar", playlist: "", why: "", lessons: [lesson("a"), lesson("b")] },
  { id: "c2", skill: "sql", title: "SQL", channel: "", channelUrl: "", lang: "ar", playlist: "", why: "", lessons: [lesson("c")] },
] as Course[];
const EMPTY: LearningProgress = { watched: {}, quiz: {}, practical: {} };

test("a new student has zero progress and no evidence, never a made-up level", () => {
  const s = courseStats(EMPTY, courses);
  assert.deepEqual(trackProgress(s), { done: 0, total: 5, share: 0 });
  assert.equal(evidence(EMPTY, courses).length, 0);
  assert.equal(skillSummary(s, []).every((k) => k.avg === null && k.evidence === 0), true);
  assert.equal(s[0].next?.videoId, "a");
});

test("a lesson counts only when watched and its quiz is passed", () => {
  const p: LearningProgress = {
    watched: { a: true, b: true },
    quiz: { a: { score: 4, total: 5, at: "2026-11-01" }, b: { score: 2, total: 5, at: "2026-11-02" } },
    practical: { c1: { score: 3, total: 4, at: "2026-11-03" } },
  };
  const s = courseStats(p, courses);
  assert.equal(s[0].passed, 1);           // b's quiz is below 70%
  assert.equal(s[0].next?.videoId, "b");
  assert.equal(s[0].practicalPassed, true);
  assert.ok(Math.abs((s[0].quizAvg ?? 0) - 0.6) < 1e-9);
  assert.deepEqual(trackProgress(s), { done: 2, total: 5, share: 0.4 });
  const ev = evidence(p, courses);
  assert.equal(ev[0].kind, "practical");   // newest first
  const py = skillSummary(s, ev).find((k) => k.skill === "python")!;
  assert.equal(py.evidence, 3);
  assert.equal(py.done, 2);
});
