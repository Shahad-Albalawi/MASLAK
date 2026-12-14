// Deterministic synthetic population for the admin simulation dashboard.
// A seeded generator keeps every number stable across reloads and builds.

import { STUDENTS, PROJECTS, type SkillId, type Strength } from "./data";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = rng(424242);
const normal = (mean: number, sd: number) => {
  const u = 1 - rand(), v = rand();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export const TRACKS = [
  { id: "web", name: "تطوير الويب المتكامل", skills: ["frontend", "backend", "sql", "comm"] as SkillId[], share: 0.3 },
  { id: "py", name: "تحليل البيانات باستخدام Python", skills: ["python", "pandas", "sql", "viz", "comm"] as SkillId[], share: 0.3 },
  { id: "pbi", name: "تحليل البيانات باستخدام Power BI", skills: ["powerbi", "viz", "sql", "comm"] as SkillId[], share: 0.2 },
  { id: "ux", name: "تصميم تجربة وواجهة المستخدم", skills: ["uxui", "viz", "comm"] as SkillId[], share: 0.2 },
];

// Typical mean level per skill for students enrolled in a track (synthetic).
const MEANS: Partial<Record<SkillId, number>> = { python: 52, pandas: 48, sql: 41, viz: 50, powerbi: 46, comm: 63, frontend: 55, backend: 47, uxui: 57 };

export interface SynthStudent {
  id: string;
  track: string;
  levels: Partial<Record<SkillId, number>>;
  strength: Strength;
  evidence: number;
  aiLevel3Share: number; // share of assisted tasks that used a level-3 hint
}

export const POPULATION: SynthStudent[] = Array.from({ length: 240 }, (_, i) => {
  const r = rand();
  let acc = 0;
  const track = TRACKS.find((t) => (acc += t.share) >= r) ?? TRACKS[0];
  const levels = Object.fromEntries(track.skills.map((s) => [s, clamp(normal(MEANS[s] ?? 50, 16))]));
  const evidence = Math.max(1, Math.round(normal(11, 6)));
  return {
    id: `s${i}`, track: track.id, levels, evidence,
    strength: evidence >= 14 ? "قوية" : evidence >= 7 ? "متوسطة" : "محدودة",
    aiLevel3Share: Math.max(0, Math.min(1, normal(0.18, 0.12))),
  };
});

export const COMPANIES = [
  { name: "نخلة للتجزئة", sector: "تجزئة", projects: 3, rating: 4.6, status: "موثّقة" },
  { name: "واحة للاتصالات", sector: "اتصالات", projects: 2, rating: 4.4, status: "موثّقة" },
  { name: "صيدليات الدواء", sector: "صحة", projects: 1, rating: 4.8, status: "موثّقة" },
  { name: "مجموعة سدير", sector: "خدمات", projects: 2, rating: 4.1, status: "موثّقة" },
  { name: "مقهى رواق", sector: "ضيافة", projects: 4, rating: 4.5, status: "موثّقة" },
  { name: "عيادات ندى", sector: "صحة", projects: 2, rating: 4.7, status: "موثّقة" },
  { name: "رحلات الشمال", sector: "سياحة", projects: 1, rating: 0, status: "بانتظار التحقق" },
];

/** Histogram of a skill across the population, in 10-point buckets. */
export function histogram(skill: SkillId, track?: string) {
  const vals = POPULATION.filter((p) => !track || p.track === track).map((p) => p.levels[skill]).filter((v): v is number => v !== undefined);
  const buckets = Array.from({ length: 10 }, (_, i) => ({ from: i * 10, count: 0 }));
  vals.forEach((v) => buckets[Math.min(9, Math.floor(v / 10))].count++);
  const mean = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  return { buckets, mean, n: vals.length };
}

export const STATS = {
  students: POPULATION.length + STUDENTS.length,
  companies: COMPANIES.length,
  openProjects: PROJECTS.length,
  evidence: POPULATION.reduce((a, p) => a + p.evidence, 0),
};

export type Flag = "large-paste" | "l3-streak" | "tab-switch" | "none";

export interface AiLog {
  id: string;
  student: string;
  assessment: string;
  mode: "اشرح" | "تلميح" | "تصحيح الأخطاء" | "راجع طريقتي" | "طلب مرفوض";
  level?: number;
  time: string;
  flag: Flag;
  status: "مفتوح" | "رُوجع — لا مشكلة" | "رُوجع — أُعيد التقييم";
}

export const AI_LOGS: AiLog[] = [
  { id: "L-9012", student: "سارة الحربي", assessment: "تحدي JOIN والاستعلامات المجمّعة", mode: "طلب مرفوض", time: "27 سبتمبر · 14:22", flag: "none", status: "رُوجع — لا مشكلة" },
  { id: "L-9011", student: "ريم العنزي", assessment: "نقطة تحقق: Pandas المتوسط", mode: "تصحيح الأخطاء", time: "27 سبتمبر · 13:05", flag: "large-paste", status: "مفتوح" },
  { id: "L-9009", student: "عبدالله الغامدي", assessment: "تحدي معادلات DAX", mode: "تلميح", level: 3, time: "27 سبتمبر · 11:48", flag: "l3-streak", status: "مفتوح" },
  { id: "L-9004", student: "فيصل العتيبي", assessment: "نقطة تحقق: REST APIs", mode: "اشرح", time: "26 سبتمبر · 19:30", flag: "tab-switch", status: "رُوجع — أُعيد التقييم" },
  { id: "L-8998", student: "نورة الشهري", assessment: "تحدي مكوّنات React", mode: "راجع طريقتي", time: "26 سبتمبر · 16:12", flag: "none", status: "رُوجع — لا مشكلة" },
  { id: "L-8990", student: "يوسف المطيري", assessment: "تحدي دوال النوافذ", mode: "تلميح", level: 2, time: "26 سبتمبر · 10:41", flag: "none", status: "رُوجع — لا مشكلة" },
  { id: "L-8987", student: "سارة الحربي", assessment: "تحدي الدوال وإعادة الاستخدام", mode: "تلميح", level: 3, time: "5 سبتمبر · 20:03", flag: "l3-streak", status: "رُوجع — لا مشكلة" },
];

export const FLAG_LABEL: Record<Flag, string> = {
  "large-paste": "لصق كبير من خارج البيئة",
  "l3-streak": "تلميحات مستوى 3 متتالية",
  "tab-switch": "مغادرة نافذة التقييم",
  none: "—",
};

// Synthetic activity for the revenue card (this month). Amounts are derived
// from the real prices and commission rate, so changing them updates the card.
export const ACTIVITY = { monthlySubscribers: 214, trackPurchases: 38, projectVolume: 48_200 };
