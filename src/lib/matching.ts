// Academic matching: suggests study partners from the card each student chose to share.
// A simple, explainable score (no hidden model): every point comes with a reason the student can read.

export type MatchCard = {
  user_id: string; name: string; university: string; major: string; country: string;
  subjects: string[]; times: string[]; langs: string[]; goal: string; visible: boolean;
};

export const TIMES = [
  { id: "morning", ar: "الصباح" },
  { id: "afternoon", ar: "العصر" },
  { id: "evening", ar: "المساء" },
  { id: "night", ar: "آخر الليل" },
] as const;
export const LANGS = [
  { id: "ar", ar: "العربية" },
  { id: "en", ar: "الإنجليزية" },
] as const;
export const SUBJECT_SUGGESTIONS = [
  "الذكاء الاصطناعي", "تعلّم الآلة", "هياكل البيانات", "قواعد البيانات", "تحليل البيانات", "Python",
  "الإحصاء", "الرياضيات المتقطعة", "التفاضل والتكامل", "الشبكات", "أمن المعلومات", "هندسة البرمجيات",
  "تطوير الويب", "الرؤية الحاسوبية", "معالجة اللغة", "الحوسبة المتوازية",
];

export const WEIGHTS = { subjects: 0.5, times: 0.25, major: 0.1, langs: 0.1, university: 0.05 } as const;

/** Lowercase, no Arabic diacritics/tatweel, unified alef and ta marbuta: «الذكاء الاصطناعي» = «الذكاء الإصطناعي». */
export function norm(s: string) {
  return s.trim().toLowerCase()
    .replace(/[ً-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/\s+/g, " ");
}

const overlap = (a: string[], b: string[]) => {
  const B = new Set(b.map(norm));
  return [...new Set(a.map(norm))].filter((x) => B.has(x));
};

export type Match = { card: MatchCard; score: number; reasons: string[]; shared: string[] };

export function score(me: MatchCard, other: MatchCard): Match {
  const shared = overlap(me.subjects, other.subjects);
  const sharedShown = other.subjects.filter((s) => shared.includes(norm(s)));
  const subj = me.subjects.length && other.subjects.length
    ? shared.length / Math.min(new Set(me.subjects.map(norm)).size, new Set(other.subjects.map(norm)).size) : 0;
  const times = overlap(me.times, other.times);
  const timeScore = me.times.length && other.times.length ? times.length / Math.min(me.times.length, other.times.length) : 0;
  const langs = overlap(me.langs, other.langs);
  const sameMajor = Boolean(me.major && other.major && norm(me.major) === norm(other.major));
  const sameUni = Boolean(me.university && other.university && norm(me.university) === norm(other.university));

  const s = WEIGHTS.subjects * subj + WEIGHTS.times * timeScore + WEIGHTS.major * (sameMajor ? 1 : 0)
    + WEIGHTS.langs * (langs.length ? 1 : 0) + WEIGHTS.university * (sameUni ? 1 : 0);

  const reasons: string[] = [];
  if (sharedShown.length) reasons.push(`تذاكرون ${sharedShown.slice(0, 3).join("، ")}`);
  if (times.length) reasons.push(`وقت المذاكرة: ${TIMES.filter((t) => times.includes(t.id)).map((t) => t.ar).join(" و")}`);
  if (sameMajor) reasons.push("نفس التخصص");
  if (sameUni) reasons.push("نفس الجامعة");
  if (langs.length) reasons.push(`لغة مشتركة: ${LANGS.filter((l) => langs.includes(l.id)).map((l) => l.ar).join(" و")}`);
  return { card: other, score: Math.round(s * 100), reasons, shared: sharedShown };
}

/** Best partners first; nobody without a shared subject or a shared study time is suggested. */
export function rank(me: MatchCard, others: MatchCard[], limit = 12): Match[] {
  return others
    .filter((o) => o.user_id !== me.user_id && o.visible)
    .map((o) => score(me, o))
    .filter((m) => m.shared.length > 0 || m.reasons.some((r) => r.startsWith("وقت")))
    .sort((a, b) => b.score - a.score || a.card.name.localeCompare(b.card.name))
    .slice(0, limit);
}

/** What a student may put on her card (trimmed and limited, before it is saved). */
export function cleanCard(c: Omit<MatchCard, "user_id">): Omit<MatchCard, "user_id"> {
  const list = (a: string[], n: number, len: number) => [...new Set(a.map((x) => x.trim().slice(0, len)).filter(Boolean))].slice(0, n);
  return {
    name: c.name.trim().slice(0, 40), university: c.university.trim().slice(0, 80), major: c.major.trim().slice(0, 60),
    country: c.country.trim().slice(0, 40), subjects: list(c.subjects, 12, 40),
    times: c.times.filter((t) => TIMES.some((x) => x.id === t)).slice(0, 4),
    langs: c.langs.filter((l) => LANGS.some((x) => x.id === l)).slice(0, 4),
    goal: c.goal.trim().slice(0, 140), visible: c.visible,
  };
}
