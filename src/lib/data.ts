// Mock data for the prototype. Everything here is synthetic.

export type SkillId =
  | "python" | "pandas" | "sql" | "powerbi" | "viz" | "comm"
  | "frontend" | "backend" | "uxui";

export type EvidenceType = "project" | "challenge" | "test" | "review" | "task";
export type Condition = "independent" | "assisted";

export interface Capability { id: string; name: string }

export interface SkillDef {
  id: SkillId;
  name: string;
  kind: "technical" | "soft";
  capabilities: Capability[];
}

export interface Evidence {
  id: string;
  skill: SkillId;
  type: EvidenceType;
  title: string;
  score: number;
  date: string;
  condition: Condition;
  capabilities: string[];
  assessor: string;
  artifact?: string;
  note?: string;
}

export const SKILLS: Record<SkillId, SkillDef> = {
  python: {
    id: "python", name: "Python", kind: "technical",
    capabilities: [
      { id: "py-fn", name: "كتابة الدوال وتنظيم الكود" },
      { id: "py-ds", name: "هياكل البيانات (القوائم والقواميس)" },
      { id: "py-io", name: "قراءة الملفات ومعالجتها" },
      { id: "py-debug", name: "تتبّع الأخطاء وإصلاحها" },
      { id: "py-algo", name: "حل المشكلات المتقدمة" },
    ],
  },
  pandas: {
    id: "pandas", name: "Pandas", kind: "technical",
    capabilities: [
      { id: "pd-clean", name: "تنظيف البيانات والقيم المفقودة" },
      { id: "pd-agg", name: "التجميع والدمج" },
      { id: "pd-perf", name: "الأداء على البيانات الكبيرة" },
    ],
  },
  sql: {
    id: "sql", name: "SQL", kind: "technical",
    capabilities: [
      { id: "sql-select", name: "الاستعلامات الأساسية والربط JOIN" },
      { id: "sql-agg", name: "الاستعلامات المجمّعة" },
      { id: "sql-window", name: "الاستعلامات الفرعية ودوال النوافذ" },
    ],
  },
  powerbi: {
    id: "powerbi", name: "Power BI", kind: "technical",
    capabilities: [
      { id: "pbi-model", name: "نمذجة البيانات والعلاقات" },
      { id: "pbi-dax", name: "معادلات DAX" },
      { id: "pbi-dash", name: "بناء اللوحات" },
    ],
  },
  viz: {
    id: "viz", name: "تصوير البيانات", kind: "technical",
    capabilities: [
      { id: "viz-choice", name: "اختيار الرسم المناسب" },
      { id: "viz-story", name: "السرد بالبيانات" },
      { id: "viz-design", name: "التسلسل البصري والألوان" },
    ],
  },
  comm: {
    id: "comm", name: "التواصل", kind: "soft",
    capabilities: [
      { id: "cm-explain", name: "شرح النتائج لصاحب القرار" },
      { id: "cm-write", name: "كتابة ملخص تسليم واضح" },
      { id: "cm-team", name: "التنسيق مع الفريق" },
    ],
  },
  frontend: { id: "frontend", name: "واجهات React", kind: "technical", capabilities: [] },
  backend: { id: "backend", name: "Node.js / API", kind: "technical", capabilities: [] },
  uxui: { id: "uxui", name: "تصميم UX/UI", kind: "technical", capabilities: [] },
};

export const TRACK_SKILLS: SkillId[] = ["python", "pandas", "sql", "viz", "powerbi", "comm"];

// ─── Sara's evidence (the only fully evidence-backed profile) ─────────────────

export const SARA_EVIDENCE: Evidence[] = [
  // Python → ≈60
  { id: "e1", skill: "python", type: "project", title: "مشروع تحليل مبيعات متجر إلكتروني", score: 62, date: "2026-08-28", condition: "assisted", capabilities: ["py-io", "py-fn"], assessor: "متجر بيت الورد + مراجعة مرشد", artifact: "ecommerce_sales.ipynb", note: "درجة المشروع تشمل تقييم الشركة (4.8/5) ومعايير المراجعة." },
  { id: "e2", skill: "python", type: "challenge", title: "تحدي معالجة القوائم والقواميس", score: 64, date: "2026-09-21", condition: "assisted", capabilities: ["py-ds"], assessor: "تصحيح آلي + معايير التحدي", artifact: "lists_dicts_challenge.py", note: "تلميحان من المستوى 1 وتلميح من المستوى 2." },
  { id: "e3", skill: "python", type: "challenge", title: "تحدي الدوال وإعادة الاستخدام", score: 56, date: "2026-09-05", condition: "assisted", capabilities: ["py-fn", "py-debug"], assessor: "تصحيح آلي + معايير التحدي", artifact: "functions_challenge.py", note: "4 تلميحات من المستوى 3." },
  { id: "e4", skill: "python", type: "test", title: "نقطة تحقق: هياكل البيانات", score: 40, date: "2026-08-14", condition: "independent", capabilities: ["py-ds", "py-algo"], assessor: "تقييم آمن — المساعد مغلق", artifact: "assessment #A-2107" },
  { id: "e5", skill: "python", type: "test", title: "نقطة تحقق: أساسيات Python", score: 58, date: "2026-07-10", condition: "independent", capabilities: ["py-fn", "py-io"], assessor: "تقييم آمن — المساعد مغلق", artifact: "assessment #A-1880" },
  { id: "e6", skill: "python", type: "review", title: "مراجعة كود مع المرشد", score: 70, date: "2026-09-10", condition: "independent", capabilities: ["py-debug", "py-fn"], assessor: "م. خالد الدوسري — مرشد", note: "«تفهم الأساسيات جيدًا، وتحتاج مزيدًا من التدريب على هياكل البيانات وكتابة كود أنظف»" },

  // Pandas → ≈55
  { id: "e7", skill: "pandas", type: "project", title: "مشروع تنظيف بيانات مبيعات (12,000 صف)", score: 65, date: "2026-09-18", condition: "assisted", capabilities: ["pd-clean"], assessor: "عيادات ندى + مراجعة مرشدة", artifact: "sales_cleaning.ipynb", note: "درجة المشروع تشمل تقييم الشركة (4.6/5)." },
  { id: "e8", skill: "pandas", type: "challenge", title: "تحدي الدمج والتجميع", score: 48, date: "2026-09-06", condition: "assisted", capabilities: ["pd-agg"], assessor: "تصحيح آلي + معايير التحدي", artifact: "groupby_merge.py" },
  { id: "e9", skill: "pandas", type: "test", title: "نقطة تحقق: Pandas الأساسي", score: 45, date: "2026-09-03", condition: "independent", capabilities: ["pd-clean", "pd-agg"], assessor: "تقييم آمن — المساعد مغلق", artifact: "assessment #A-2190" },

  // SQL → ≈30 (no project yet → preliminary)
  { id: "e10", skill: "sql", type: "test", title: "نقطة تحقق: SELECT و JOIN", score: 40, date: "2026-09-02", condition: "independent", capabilities: ["sql-select"], assessor: "تقييم آمن — المساعد مغلق", artifact: "assessment #A-2051" },
  { id: "e11", skill: "sql", type: "challenge", title: "تحدي الاستعلامات المجمّعة", score: 22, date: "2026-08-30", condition: "assisted", capabilities: ["sql-agg"], assessor: "تصحيح آلي + معايير التحدي", artifact: "aggregations.sql", note: "6 طلبات «تصحيح أخطاء» في تحدٍّ واحد." },

  // Power BI → ≈20 (no project yet → preliminary)
  { id: "e12", skill: "powerbi", type: "test", title: "نقطة تحقق: أساسيات Power BI", score: 26, date: "2026-09-09", condition: "independent", capabilities: ["pbi-model"], assessor: "تقييم آمن — المساعد مغلق", artifact: "assessment #A-2240" },
  { id: "e13", skill: "powerbi", type: "challenge", title: "تحدي أول لوحة بيانات", score: 15, date: "2026-09-12", condition: "assisted", capabilities: ["pbi-dash"], assessor: "تصحيح يدوي بمعايير", artifact: "first_dashboard.pbix" },

  // Visualization → ≈50
  { id: "e14", skill: "viz", type: "project", title: "مشروع رسوم المبيعات الشهرية", score: 52, date: "2026-08-20", condition: "assisted", capabilities: ["viz-choice", "viz-design"], assessor: "مقهى رواق + مراجعة مرشد", artifact: "monthly_sales_charts.ipynb", note: "«الرسوم دقيقة، لكنها تحتاج إلى رسالة واضحة لصاحب القرار.»" },
  { id: "e15", skill: "viz", type: "project", title: "رسوم تحليل متجر إلكتروني", score: 55, date: "2026-08-28", condition: "assisted", capabilities: ["viz-choice"], assessor: "متجر بيت الورد + مراجعة مرشد", artifact: "ecommerce_sales.ipynb" },
  { id: "e16", skill: "viz", type: "challenge", title: "تحدي اختيار الرسم المناسب", score: 45, date: "2026-09-15", condition: "assisted", capabilities: ["viz-choice"], assessor: "تصحيح يدوي بمعايير", artifact: "chart_choice.pdf" },
  { id: "e17", skill: "viz", type: "review", title: "مراجعة لوحة مع المرشدة", score: 50, date: "2026-09-16", condition: "independent", capabilities: ["viz-story"], assessor: "ريم السبيعي — مرشدة" },

  // Communication (soft skill) → ≈75
  { id: "e18", skill: "comm", type: "task", title: "عرض نتائج المشروع لمتجر بيت الورد", score: 80, date: "2026-08-28", condition: "independent", capabilities: ["cm-explain"], assessor: "معايير العرض: الوضوح، الإجابة عن الأسئلة، الزمن", artifact: "final_presentation.pdf" },
  { id: "e19", skill: "comm", type: "task", title: "ملخص تسليم مشروع عيادات ندى", score: 70, date: "2026-09-18", condition: "independent", capabilities: ["cm-write"], assessor: "معايير الملخص التنفيذي", artifact: "handover_note.pdf" },
  { id: "e20", skill: "comm", type: "review", title: "تقييم الزملاء — مشروع متجر بيت الورد", score: 80, date: "2026-09-20", condition: "independent", capabilities: ["cm-team"], assessor: "عمر القحطاني — زميل فريق", note: "«تشرح النتائج بوضوح وتلتزم بالتواصل اليومي مع الفريق.»" },
  { id: "e21", skill: "comm", type: "review", title: "مراجعة المرشد للتواصل مع العميل", score: 70, date: "2026-09-10", condition: "independent", capabilities: ["cm-explain"], assessor: "م. خالد الدوسري — مرشد" },
];

// ─── Other (synthetic) students — summarized levels only ─────────────────────

export type Strength = "محدودة" | "متوسطة" | "قوية";

export interface Student {
  id: string;
  name: string;
  initials: string;
  track: string;
  levels: Partial<Record<SkillId, number>>;
  strength: Partial<Record<SkillId, Strength>>;
  onTime: number;       // % of milestones delivered on time
  projects: number;
  rating: number;       // avg company rating /5
  hours: number;        // weekly availability
  color: string;
}

export const STUDENTS: Student[] = [
  { id: "sara", name: "سارة الحربي", initials: "س", track: "تحليل البيانات باستخدام Python", levels: {}, strength: {}, onTime: 100, projects: 3, rating: 4.6, hours: 12, color: "#4F46E5" },
  { id: "yousef", name: "يوسف المطيري", initials: "ي", track: "تحليل البيانات باستخدام Python", levels: { python: 74, pandas: 72, sql: 70, viz: 58, powerbi: 35, comm: 62 }, strength: { python: "قوية", pandas: "قوية", sql: "متوسطة", viz: "متوسطة" }, onTime: 92, projects: 5, rating: 4.5, hours: 15, color: "#0EA5E9" },
  { id: "omar", name: "عمر القحطاني", initials: "ع", track: "تحليل البيانات باستخدام Power BI", levels: { powerbi: 78, viz: 72, sql: 55, comm: 70, pandas: 30 }, strength: { powerbi: "قوية", viz: "قوية", sql: "متوسطة" }, onTime: 95, projects: 6, rating: 4.7, hours: 10, color: "#F59E0B" },
  { id: "lina", name: "لينا الزهراني", initials: "ل", track: "تصميم تجربة وواجهة المستخدم", levels: { uxui: 82, viz: 66, comm: 80, frontend: 40 }, strength: { uxui: "قوية", viz: "متوسطة", comm: "قوية" }, onTime: 100, projects: 4, rating: 4.9, hours: 8, color: "#EC4899" },
  { id: "faisal", name: "فيصل العتيبي", initials: "ف", track: "تطوير الويب المتكامل", levels: { backend: 71, frontend: 58, sql: 64, comm: 55 }, strength: { backend: "قوية", sql: "متوسطة" }, onTime: 80, projects: 3, rating: 4.1, hours: 20, color: "#10B981" },
  { id: "noura", name: "نورة الشهري", initials: "ن", track: "تطوير الويب المتكامل", levels: { frontend: 68, backend: 52, uxui: 45, comm: 72 }, strength: { frontend: "قوية", backend: "متوسطة" }, onTime: 97, projects: 4, rating: 4.6, hours: 12, color: "#8B5CF6" },
  { id: "abdullah", name: "عبدالله الغامدي", initials: "ع", track: "تحليل البيانات باستخدام Power BI", levels: { powerbi: 64, viz: 60, sql: 48, comm: 58 }, strength: { powerbi: "متوسطة", viz: "متوسطة" }, onTime: 75, projects: 2, rating: 3.9, hours: 18, color: "#14B8A6" },
  { id: "reem", name: "ريم العنزي", initials: "ر", track: "تحليل البيانات باستخدام Python", levels: { python: 60, pandas: 58, sql: 52, viz: 61, comm: 66 }, strength: { python: "متوسطة", pandas: "قوية", sql: "محدودة" }, onTime: 88, projects: 2, rating: 4.3, hours: 10, color: "#F43F5E" },
];

// ─── Requirements, tracks and projects ───────────────────────────────────────

export interface Requirement {
  skill: SkillId;
  target: number;   // level considered "ready"
  weight: number;
  min?: number;     // if set, the skill is critical: below it = not eligible
}

export const TRACK = {
  name: "تحليل البيانات باستخدام Python",
  requirements: [
    { skill: "python", target: 75, weight: 25, min: 50 },
    { skill: "pandas", target: 75, weight: 25, min: 50 },
    { skill: "sql", target: 70, weight: 20, min: 50 },
    { skill: "viz", target: 70, weight: 15 },
    { skill: "comm", target: 70, weight: 10 },
    { skill: "powerbi", target: 60, weight: 5 },
  ] as Requirement[],
};

export interface Role {
  id: string;
  name: string;
  share: number;          // share of the project budget
  requirements: Requirement[];
  optional?: boolean;
}

export interface Project {
  id: string;
  title: string;
  company: string;
  companyInitial: string;
  budget: number;
  weeks: number;
  difficulty: "مبتدئ" | "متوسط" | "متقدم";
  mode: "فردي" | "فريق";
  risk: "منخفضة" | "متوسطة" | "مرتفعة";
  riskNote: string;
  hours: string;
  track: string;
  brief: string;
  deliverables: string[];
  acceptance: string[];
  roles: Role[];
  deadline: string;
}

export const PROJECTS: Project[] = [
  {
    id: "sales-dashboard", title: "لوحة المبيعات", company: "نخلة للتجزئة", companyInitial: "ن",
    budget: 3500, weeks: 3, difficulty: "متوسط", mode: "فريق", risk: "متوسطة",
    riskNote: "بيانات المصدر من 4 فروع وبصيغ مختلفة وغير منظّمة.", hours: "45–60 ساعة",
    track: "تحليل البيانات", deadline: "2026-10-08",
    brief: "متجر تجزئة ناشئ بأربعة فروع يريد لوحة مبيعات أسبوعية توضح أداء الفروع والمنتجات، مع ملخص قصير لأهم ثلاث ملاحظات للإدارة.",
    deliverables: ["ملف بيانات موحّد ونظيف للفروع الأربعة", "لوحة Power BI بثلاث صفحات", "ملخص تنفيذي من صفحة واحدة", "عرض قصير (10 دقائق) للإدارة"],
    acceptance: ["اللوحة تعمل على بيانات آخر 12 شهرًا دون أخطاء", "تطابق الإجماليات مع كشف المحاسبة بنسبة 100%", "تحديث البيانات يتم بخطوة واحدة موثّقة", "الملخص يجيب عن: أي فرع يتراجع؟ ولماذا؟"],
    roles: [
      { id: "lead", name: "محلل بيانات رئيسي", share: 0.3, requirements: [{ skill: "sql", target: 65, weight: 40, min: 50 }, { skill: "pandas", target: 65, weight: 30 }, { skill: "comm", target: 65, weight: 30 }] },
      { id: "pbi", name: "مطوّر Power BI", share: 0.3, requirements: [{ skill: "powerbi", target: 70, weight: 55, min: 55 }, { skill: "viz", target: 65, weight: 30 }, { skill: "comm", target: 60, weight: 15 }] },
      { id: "prep", name: "تجهيز وتنظيف البيانات", share: 0.25, requirements: [{ skill: "pandas", target: 65, weight: 45, min: 50 }, { skill: "python", target: 65, weight: 35, min: 50 }, { skill: "comm", target: 60, weight: 20 }] },
      { id: "ux", name: "مصمم تجربة اللوحة", share: 0.15, optional: true, requirements: [{ skill: "uxui", target: 70, weight: 60, min: 55 }, { skill: "viz", target: 60, weight: 40 }] },
    ],
  },
  {
    id: "churn", title: "تحليل أسباب تسرّب العملاء", company: "واحة للاتصالات", companyInitial: "و",
    budget: 2000, weeks: 2, difficulty: "متوسط", mode: "فردي", risk: "منخفضة",
    riskNote: "البيانات جاهزة ومجهولة الهوية.", hours: "25–30 ساعة", track: "تحليل البيانات", deadline: "2026-10-08",
    brief: "تحليل وصفي لبيانات 8,000 مشترك لمعرفة أبرز العوامل المرتبطة بإلغاء الاشتراك.",
    deliverables: ["دفتر تحليل Python موثّق", "5 رسوم بيانية رئيسية", "توصيات مكتوبة"],
    acceptance: ["التحليل قابل لإعادة التشغيل", "كل استنتاج مدعوم برسم أو جدول"],
    roles: [{ id: "solo", name: "محلل بيانات", share: 1, requirements: [{ skill: "python", target: 65, weight: 35, min: 50 }, { skill: "pandas", target: 65, weight: 35, min: 50 }, { skill: "viz", target: 60, weight: 15 }, { skill: "comm", target: 60, weight: 15 }] }],
  },
  {
    id: "sql-report", title: "تقرير مبيعات شهري من قاعدة البيانات", company: "صيدليات الدواء", companyInitial: "ص",
    budget: 1600, weeks: 2, difficulty: "مبتدئ", mode: "فردي", risk: "منخفضة",
    riskNote: "وصول للقراءة فقط إلى نسخة مجهولة من قاعدة البيانات.", hours: "20 ساعة", track: "تحليل البيانات", deadline: "2026-10-12",
    brief: "استعلامات SQL تُنتج تقرير مبيعات شهريًا لكل فرع وفئة دواء، مع ملخص من صفحة واحدة.",
    deliverables: ["ملف استعلامات SQL موثّق", "تقرير شهري", "ملخص من صفحة"], acceptance: ["الاستعلامات تعمل على نسخة الإنتاج دون تعديل"],
    roles: [{ id: "solo", name: "محلل بيانات SQL", share: 1, requirements: [{ skill: "sql", target: 65, weight: 50, min: 50 }, { skill: "pandas", target: 55, weight: 20 }, { skill: "comm", target: 60, weight: 30 }] }],
  },
  {
    id: "hr-dashboard", title: "لوحة تحليلات الموارد البشرية", company: "مجموعة سدير", companyInitial: "س",
    budget: 1500, weeks: 2, difficulty: "مبتدئ", mode: "فردي", risk: "منخفضة",
    riskNote: "بيانات حساسة؛ تُعرض مجهولة الهوية فقط.", hours: "20 ساعة", track: "تحليل البيانات", deadline: "2026-10-15",
    brief: "لوحة Power BI لمؤشرات الدوران الوظيفي والغياب.",
    deliverables: ["لوحة Power BI", "دليل استخدام قصير"], acceptance: ["المؤشرات الخمسة محسوبة بمعادلات DAX موثّقة"],
    roles: [{ id: "solo", name: "مطوّر Power BI", share: 1, requirements: [{ skill: "powerbi", target: 65, weight: 50, min: 50 }, { skill: "viz", target: 65, weight: 30 }, { skill: "comm", target: 60, weight: 20 }] }],
  },
  {
    id: "cafe-landing", title: "صفحة هبوط لسلسلة مقاهٍ", company: "مقهى رواق", companyInitial: "ر",
    budget: 1200, weeks: 1, difficulty: "مبتدئ", mode: "فردي", risk: "منخفضة",
    riskNote: "نطاق واضح ومحدود.", hours: "15 ساعة", track: "تطوير الويب", deadline: "2026-10-05",
    brief: "صفحة هبوط سريعة ومتجاوبة لإطلاق فرع جديد.", deliverables: ["صفحة React منشورة"], acceptance: ["Lighthouse ≥ 90"],
    roles: [{ id: "solo", name: "مطوّر واجهات", share: 1, requirements: [{ skill: "frontend", target: 65, weight: 80, min: 50 }, { skill: "comm", target: 55, weight: 20 }] }],
  },
  {
    id: "clinic-ux", title: "نموذج تجربة تطبيق حجز لعيادة", company: "عيادات ندى", companyInitial: "ن",
    budget: 1800, weeks: 2, difficulty: "متوسط", mode: "فردي", risk: "منخفضة",
    riskNote: "يتطلب مقابلات قصيرة مع مرضى.", hours: "25 ساعة", track: "تصميم UX/UI", deadline: "2026-10-12",
    brief: "نموذج أولي تفاعلي لتطبيق حجز المواعيد.", deliverables: ["نموذج Figma تفاعلي"], acceptance: ["اختبار قابلية استخدام مع 5 مستخدمين"],
    roles: [{ id: "solo", name: "مصمم UX/UI", share: 1, requirements: [{ skill: "uxui", target: 70, weight: 75, min: 55 }, { skill: "comm", target: 60, weight: 25 }] }],
  },
  {
    id: "booking-api", title: "واجهة برمجية لنظام الحجوزات", company: "رحلات الشمال", companyInitial: "ر",
    budget: 4000, weeks: 4, difficulty: "متقدم", mode: "فريق", risk: "متوسطة",
    riskNote: "تكامل مع نظام دفع خارجي.", hours: "70 ساعة", track: "تطوير الويب", deadline: "2026-10-20",
    brief: "API لحجوزات الرحلات مع لوحة إدارة بسيطة.", deliverables: ["API موثّق", "لوحة إدارة"], acceptance: ["اختبارات آلية تغطي 80%"],
    roles: [
      { id: "be", name: "مطوّر خلفية", share: 0.6, requirements: [{ skill: "backend", target: 70, weight: 70, min: 55 }, { skill: "sql", target: 60, weight: 30 }] },
      { id: "fe", name: "مطوّر واجهات", share: 0.4, requirements: [{ skill: "frontend", target: 65, weight: 80, min: 50 }, { skill: "comm", target: 55, weight: 20 }] },
    ],
  },
];

// ─── Learning path ────────────────────────────────────────────────────────────

export interface Module {
  id: string;
  title: string;
  skills: SkillId[];
  status: "done" | "current" | "next" | "locked";
  resources: { title: string; source: string; kind: "فيديو" | "مقال" | "مادة مفتوحة"; duration: string }[];
  practice: string;
  challenge: string;
  checkpoint: string;
}

export const MODULES: Module[] = [
  { id: "m1", title: "أساسيات Python", skills: ["python"], status: "done",
    resources: [{ title: "Python للمبتدئين — قائمة تشغيل", source: "YouTube · Elzero Web School", kind: "فيديو", duration: "9 س" }, { title: "The Python Tutorial", source: "docs.python.org", kind: "مادة مفتوحة", duration: "4 س" }],
    practice: "10 تمارين قصيرة على الدوال والحلقات", challenge: "تحدي الدوال وإعادة الاستخدام", checkpoint: "نقطة تحقق: أساسيات Python" },
  { id: "m2", title: "هياكل البيانات", skills: ["python"], status: "done",
    resources: [{ title: "Lists, Dicts & Sets", source: "Real Python", kind: "مقال", duration: "2 س" }],
    practice: "تمارين القواميس المتداخلة", challenge: "تحدي معالجة القوائم والقواميس", checkpoint: "نقطة تحقق: هياكل البيانات" },
  { id: "m3", title: "Pandas وتنظيف البيانات", skills: ["pandas", "python"], status: "done",
    resources: [{ title: "Data Cleaning with Pandas", source: "YouTube · Data School", kind: "فيديو", duration: "3 س" }, { title: "Kaggle Learn: Pandas", source: "kaggle.com/learn", kind: "مادة مفتوحة", duration: "4 س" }],
    practice: "تنظيف ملف مبيعات فيه قيم مفقودة ومكررة", challenge: "Python Data Cleaning", checkpoint: "نقطة تحقق: Pandas المتوسط" },
  { id: "m4", title: "SQL للمحللين", skills: ["sql"], status: "current",
    resources: [{ title: "SQL for Data Analysis", source: "Mode Analytics", kind: "مادة مفتوحة", duration: "6 س" }, { title: "SQLBolt", source: "sqlbolt.com", kind: "مادة مفتوحة", duration: "3 س" }],
    practice: "20 استعلامًا على قاعدة بيانات متجر", challenge: "تحدي JOIN والاستعلامات المجمّعة", checkpoint: "نقطة تحقق: SQL المتوسط" },
  { id: "m5", title: "تصوير البيانات والسرد", skills: ["viz", "comm"], status: "next",
    resources: [{ title: "Storytelling with Data — ملخصات", source: "storytellingwithdata.com", kind: "مقال", duration: "2 س" }],
    practice: "إعادة تصميم 3 رسوم سيئة", challenge: "تحدي السرد بالبيانات", checkpoint: "نقطة تحقق: الرسم المناسب" },
  { id: "m6", title: "مشروع تحليل مصغّر", skills: ["python", "pandas", "viz", "comm"], status: "locked",
    resources: [{ title: "بيانات مفتوحة: هيئة الإحصاء", source: "stats.gov.sa", kind: "مادة مفتوحة", duration: "—" }],
    practice: "اختيار سؤال تحليلي وتحديد البيانات", challenge: "مشروع كامل بمراجعة مرشد", checkpoint: "عرض النتائج أمام مرشد" },
];

// ─── Earnings ─────────────────────────────────────────────────────────────────

export const PLATFORM_FEE = 0.15;

export const PAYOUTS = [
  { project: "تحليل مبيعات متجر إلكتروني", company: "متجر بيت الورد", gross: 1200, date: "2026-08-30", status: "مدفوعة" as const, rating: 4.8 },
  { project: "رسوم المبيعات الشهرية", company: "مقهى رواق", gross: 680, date: "2026-08-22", status: "مدفوعة" as const, rating: 4.4 },
  { project: "تنظيف بيانات المبيعات", company: "عيادات ندى", gross: 1000, date: "2026-09-22", status: "مدفوعة" as const, rating: 4.6 },
];
