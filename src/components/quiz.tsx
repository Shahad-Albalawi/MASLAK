"use client";

import { useMemo, useState } from "react";
import { Check, X, ArrowRight, RotateCcw, Trophy } from "lucide-react";
import { Button, Progress } from "@/components/ui";
import type { Question } from "@/lib/quizzes";
import { PASS_RATIO } from "@/lib/progress";
import { cn } from "@/lib/utils";

// Deterministic shuffle so the correct option isn't always in the same place,
// and server/client renders agree. A new attempt uses a new seed.
function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function shuffleQuestion(q: Question, seed: string) {
  const rand = seeded(seed);
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

const LETTERS = ["A", "B", "C", "D", "E"];

export function Quiz({ id, questions, onFinish }: { id: string; questions: Question[]; onFinish: (score: number, total: number) => void }) {
  const [attempt, setAttempt] = useState(0);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const qs = useMemo(() => questions.map((q, k) => shuffleQuestion(q, `${id}:${k}:${attempt}`)), [questions, id, attempt]);
  const q = qs[i];
  const total = qs.length;

  const choose = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === q.answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (i + 1 < total) { setI(i + 1); setPicked(null); return; }
    setFinished(true);
    onFinish(score, total);
  };

  const retry = () => { setAttempt((a) => a + 1); setI(0); setPicked(null); setScore(0); setFinished(false); };

  if (!total) return <p className="p-5 text-[14px] text-muted">No quiz for this lesson yet.</p>;

  if (finished) {
    const passed = score / total >= PASS_RATIO;
    return (
      <div dir="ltr" className="rise p-6 text-center">
        <div className={cn("mx-auto grid size-16 place-items-center rounded-full", passed ? "bg-evidence-soft text-evidence" : "bg-warn-soft text-warn")}>
          {passed ? <Trophy className="size-8" /> : <RotateCcw className="size-7" />}
        </div>
        <div className="num mt-3 text-3xl font-bold text-ink">{score}/{total}</div>
        <p className="mt-1 text-[14px] text-muted">
          {passed ? "Lesson complete. Great work!" : `You need ${Math.ceil(total * PASS_RATIO)} correct answers to pass. Review the video and try again.`}
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <Button variant="secondary" onClick={retry}><RotateCcw className="size-4" /> Try again</Button>
        </div>
      </div>
    );
  }

  return (
    <div dir="ltr" className="p-5 text-left">
      <div className="mb-4 flex items-center gap-3">
        <span className="num text-[12px] font-medium text-muted">Question {i + 1} of {total}</span>
        <Progress value={(i / total) * 100} className="flex-1" />
        <span className="num text-[12px] text-muted">Score {score}</span>
      </div>
      <h3 className="text-[16px] font-semibold leading-snug text-ink" style={{ fontFamily: "var(--font-latin), var(--font-arabic), sans-serif" }}>{q.q}</h3>
      {q.code && (
        <pre className="mt-3 overflow-x-auto rounded-xl bg-[#0d1130] p-4 font-mono text-[13px] leading-6 text-[#dfe3ff]">{q.code}</pre>
      )}
      <div className="mt-4 grid gap-2">
        {q.options.map((o, k) => {
          const isAnswer = picked !== null && k === q.answer;
          const isWrongPick = picked === k && k !== q.answer;
          return (
            <button key={k} onClick={() => choose(k)} disabled={picked !== null}
              className={cn("flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-[14px] transition",
                picked === null && "border-line hover:border-primary/50 hover:bg-primary-soft/40",
                isAnswer && "border-evidence bg-evidence-soft text-ink",
                isWrongPick && "border-risk bg-risk-soft text-ink",
                picked !== null && !isAnswer && !isWrongPick && "border-line opacity-60")}>
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg text-[12px] font-bold",
                isAnswer ? "bg-evidence text-white" : isWrongPick ? "bg-risk text-white" : "bg-surface-2 text-muted")}>
                {isAnswer ? <Check className="size-4" /> : isWrongPick ? <X className="size-4" /> : LETTERS[k]}
              </span>
              <span className={cn("text-ink", /[(){}=\[\]"'.]/.test(o) && "font-mono text-[13px]")}>{o}</span>
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <div className="rise mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-2 p-4">
          <p className="text-[13px] leading-relaxed text-ink">
            <span className={cn("font-semibold", picked === q.answer ? "text-evidence" : "text-risk")}>{picked === q.answer ? "Correct. " : "Not quite. "}</span>
            {q.explain}
          </p>
          <Button size="sm" onClick={next}>{i + 1 < total ? "Next" : "See result"} <ArrowRight className="size-4" /></Button>
        </div>
      )}
    </div>
  );
}
