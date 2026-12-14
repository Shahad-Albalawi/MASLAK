// The real project market: what a company posts and what a student sends when she applies.
// The same limits are enforced by the database (supabase/market.sql); these checks give clear messages first.

export const MODES = ["فردي", "فريق"] as const;
export const LEVELS = ["مبتدئ", "متوسط", "متقدم"] as const;
export const SKILL_SUGGESTIONS = [
  "Python", "SQL", "Excel", "Power BI", "Pandas", "تصوير البيانات", "تحليل البيانات", "تعلّم الآلة",
  "تطوير الويب", "React", "تصميم واجهات", "تجربة المستخدم", "كتابة المحتوى", "التواصل",
];

export type ProjectInput = {
  title: string; summary: string; deliverables: string; skills: string[];
  budget: number; weeks: number; mode: (typeof MODES)[number]; level: (typeof LEVELS)[number]; seats: number;
};
export type Project = ProjectInput & { id: string; company_id: string; company_name: string; status: "open" | "closed"; created_at: string };

export type ApplicationInput = { note: string; links: string; contact: string };
export type Application = ApplicationInput & {
  id: string; project_id: string; student_id: string; student_name: string; student_org: string;
  status: "pending" | "accepted" | "declined"; reply: string; created_at: string;
};

export const STATUS_AR: Record<Application["status"], string> = { pending: "قيد المراجعة", accepted: "مقبول", declined: "غير مقبول" };

/** Trim and check a project before it is posted. Returns the clean project or the first problem, in Arabic. */
export function checkProject(p: ProjectInput): { ok: true; value: ProjectInput } | { ok: false; error: string } {
  const value: ProjectInput = {
    title: p.title.trim(), summary: p.summary.trim(), deliverables: p.deliverables.trim(),
    skills: [...new Set(p.skills.map((s) => s.trim()).filter(Boolean))].slice(0, 8),
    budget: Math.round(Number(p.budget)), weeks: Math.round(Number(p.weeks)),
    mode: MODES.includes(p.mode) ? p.mode : "فردي", level: LEVELS.includes(p.level) ? p.level : "مبتدئ",
    seats: Math.round(Number(p.seats)),
  };
  if (value.title.length < 4 || value.title.length > 90) return { ok: false, error: "اكتب عنوانًا من 4 إلى 90 حرفًا." };
  if (value.summary.length < 20) return { ok: false, error: "صف المشروع في 20 حرفًا على الأقل: ما المشكلة وما المطلوب؟" };
  if (value.summary.length > 1500) return { ok: false, error: "الوصف أطول من 1500 حرف." };
  if (value.deliverables.length > 1000) return { ok: false, error: "المخرجات أطول من 1000 حرف." };
  if (!value.skills.length) return { ok: false, error: "أضف مهارة واحدة على الأقل." };
  if (!Number.isFinite(value.budget) || value.budget < 0 || value.budget > 1_000_000) return { ok: false, error: "الميزانية بين 0 و1,000,000 ريال." };
  if (!Number.isFinite(value.weeks) || value.weeks < 1 || value.weeks > 26) return { ok: false, error: "المدة بين أسبوع و26 أسبوعًا." };
  if (!Number.isFinite(value.seats) || value.seats < 1 || value.seats > 10) return { ok: false, error: "عدد المقاعد بين 1 و10." };
  if (value.mode === "فردي") value.seats = 1;
  return { ok: true, value };
}

export function checkApplication(a: ApplicationInput): { ok: true; value: ApplicationInput } | { ok: false; error: string } {
  const value = { note: a.note.trim(), links: a.links.trim(), contact: a.contact.trim() };
  if (value.note.length < 10) return { ok: false, error: "اكتب سطرين على الأقل: لماذا أنت مناسب لهذا المشروع؟" };
  if (value.note.length > 600) return { ok: false, error: "الرسالة أطول من 600 حرف." };
  if (value.links.length > 300) return { ok: false, error: "الروابط أطول من 300 حرف." };
  if (value.links && !value.links.split(/\s+/).every((l) => /^https?:\/\/\S+\.\S+/.test(l))) return { ok: false, error: "اكتب الروابط كاملة تبدأ بـ https:// ومفصولة بمسافة." };
  if (value.contact.length > 120) return { ok: false, error: "طريقة التواصل أطول من 120 حرفًا." };
  return { ok: true, value };
}

/** Skills a student has on her match card that the project asks for (shown as a hint, never as a filter). */
export function sharedSkills(project: string[], mine: string[]) {
  const n = (s: string) => s.trim().toLowerCase();
  const m = new Set(mine.map(n));
  return project.filter((s) => m.has(n(s)));
}
