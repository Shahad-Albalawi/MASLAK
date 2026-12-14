"use client";

// Per-visitor learning progress, kept in this browser only (localStorage).
// Every read/write is guarded: private windows or blocked storage just start empty.

import { useCallback, useSyncExternalStore } from "react";

export interface QuizResult { score: number; total: number; at: string }

export interface Subscription { plan: "monthly" | "track"; since: string }

export interface Progress {
  watched: Record<string, true>;          // videoId → watched
  quiz: Record<string, QuizResult>;       // videoId → best result
  practical: Record<string, QuizResult>;  // courseId → practical test result
  subscription?: Subscription;            // demo only: no real payment is taken
}

const KEY = "maslak-progress-v1";
const LEGACY_KEY = "masar-progress-v1"; // before the rename to «مسلك»; read once so saved progress is kept
const EMPTY: Progress = { watched: {}, quiz: {}, practical: {} };
const listeners = new Set<() => void>();
let cache: Progress | null = null;

function read(): Progress {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY);
    cache = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: Progress) {
  cache = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; l(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(l); window.removeEventListener("storage", onStorage); };
}

export function useProgress() {
  const progress = useSyncExternalStore(subscribe, read, () => EMPTY);

  const markWatched = useCallback((videoId: string) => {
    const p = read();
    if (!p.watched[videoId]) write({ ...p, watched: { ...p.watched, [videoId]: true } });
  }, []);

  const saveQuiz = useCallback((videoId: string, score: number, total: number) => {
    const p = read();
    const prev = p.quiz[videoId];
    if (!prev || score >= prev.score) write({ ...p, quiz: { ...p.quiz, [videoId]: { score, total, at: new Date().toISOString() } } });
  }, []);

  const savePractical = useCallback((courseId: string, score: number, total: number) => {
    const p = read();
    write({ ...p, practical: { ...p.practical, [courseId]: { score, total, at: new Date().toISOString() } } });
  }, []);

  const startSubscription = useCallback((plan: Subscription["plan"]) => {
    write({ ...read(), subscription: { plan, since: new Date().toISOString() } });
  }, []);

  const cancelSubscription = useCallback(() => {
    const p = { ...read() };
    delete p.subscription;
    write(p);
  }, []);

  const reset = useCallback(() => write(EMPTY), []);

  return { progress, subscribed: !!progress.subscription, markWatched, saveQuiz, savePractical, startSubscription, cancelSubscription, reset };
}

/** A lesson is complete when its video is watched and its quiz is passed (≥ 70%). */
export const PASS_RATIO = 0.7;

export function lessonDone(p: Progress, videoId: string) {
  const q = p.quiz[videoId];
  return !!p.watched[videoId] && !!q && q.score / q.total >= PASS_RATIO;
}
