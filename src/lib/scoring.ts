// The single scoring engine. Every number in the UI (skill level, readiness,
// project match, simulation) is derived here — see DECISIONS.md for the rules.

import {
  SKILLS, SARA_EVIDENCE, STUDENTS, TRACK, TRACK_SKILLS,
  type Evidence, type EvidenceType, type Requirement, type Role, type Project,
  type SkillId, type Strength, type Student,
} from "./data";
import { daysAgo } from "./utils";

export const WEIGHTS: Record<"technical" | "soft", Partial<Record<EvidenceType, number>>> = {
  technical: { project: 40, challenge: 25, test: 20, review: 15 },
  soft: { task: 60, review: 40 },
};

export const TYPE_LABEL: Record<EvidenceType, string> = {
  project: "المشاريع",
  challenge: "التحديات العملية",
  test: "نقاط التحقق",
  review: "مراجعات المرشدين والزملاء",
  task: "مهام عملية بمعايير",
};

export const TYPE_SHORT: Record<EvidenceType, string> = {
  project: "مشروع", challenge: "تحدٍّ", test: "نقطة تحقق", review: "مراجعة", task: "مهمة",
};

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export interface ComponentScore {
  type: EvidenceType;
  label: string;
  weight: number;        // nominal weight
  effectiveWeight: number; // after redistributing missing components
  score: number | null;  // null = no evidence
  count: number;
  contribution: number;
}

export interface SkillScore {
  id: SkillId;
  name: string;
  kind: "technical" | "soft";
  level: number;
  preliminary: boolean;
  coverage: number;          // share of nominal weight that has evidence (0–1)
  strength: Strength;
  strengthReason: string;
  components: ComponentScore[];
  independent: { score: number; count: number; last?: string } | null;
  assisted: { score: number; count: number; last?: string } | null;
  capabilities: { id: string; name: string; score: number | null; count: number }[];
  evidence: Evidence[];
  lastUpdated: string;
}

function strengthOf(ev: Evidence[], kind: "technical" | "soft"): { s: Strength; why: string } {
  const types = new Set(ev.map((e) => e.type));
  const hasProject = types.has("project") || kind === "soft";
  const recentIndependent = ev.some((e) => e.condition === "independent" && daysAgo(e.date) <= 90);
  if (ev.length >= 4 && types.size >= 2 && hasProject && recentIndependent)
    return { s: "قوية", why: `${ev.length} أدلة من ${types.size} أنواع، منها ${kind === "soft" ? "مهام عملية" : "مشروع"} ونقطة تحقق مستقلة خلال 90 يومًا.` };
  if (ev.length >= 3 && types.size >= 2)
    return { s: "متوسطة", why: `${ev.length} أدلة من ${types.size} أنواع${!types.has("project") ? "، ولا يوجد مشروع بعد" : ""}${!recentIndependent ? "، ولا توجد نقطة تحقق مستقلة حديثة" : ""}.` };
  return { s: "محدودة", why: `${ev.length} ${ev.length === 1 ? "دليل واحد" : "أدلة فقط"}${!types.has("project") ? " ولا يوجد مشروع" : ""}.` };
}

function conditionSummary(ev: Evidence[]) {
  if (!ev.length) return null;
  const last = [...ev].sort((a, b) => b.date.localeCompare(a.date))[0].date;
  return { score: Math.round(avg(ev.map((e) => e.score))), count: ev.length, last };
}

export type WeightSet = typeof WEIGHTS;

export function scoreSkill(skill: SkillId, evidence: Evidence[], weightSet: WeightSet = WEIGHTS): SkillScore {
  const def = SKILLS[skill];
  const ev = evidence.filter((e) => e.skill === skill);
  const weights = weightSet[def.kind];

  const raw = (Object.entries(weights) as [EvidenceType, number][]).map(([type, weight]) => {
    const items = ev.filter((e) => e.type === type);
    return { type, weight, items, score: items.length ? avg(items.map((i) => i.score)) : null };
  });
  const presentWeight = raw.filter((r) => r.score !== null).reduce((a, r) => a + r.weight, 0);
  const coverage = presentWeight / 100;

  const components: ComponentScore[] = raw.map((r) => {
    const effectiveWeight = r.score === null || presentWeight === 0 ? 0 : (r.weight / presentWeight) * 100;
    return {
      type: r.type, label: TYPE_LABEL[r.type], weight: r.weight, effectiveWeight,
      score: r.score === null ? null : Math.round(r.score), count: r.items.length,
      contribution: r.score === null ? 0 : (r.score * effectiveWeight) / 100,
    };
  });
  const level = Math.round(components.reduce((a, c) => a + c.contribution, 0));
  const hasProject = def.kind === "soft" || ev.some((e) => e.type === "project");
  const { s, why } = strengthOf(ev, def.kind);

  return {
    id: skill, name: def.name, kind: def.kind, level,
    preliminary: coverage < 0.6 || !hasProject,
    coverage, strength: s, strengthReason: why, components,
    // Human reviews are judgments, not performance — the independent view only
    // counts work done with the assistant switched off.
    independent: conditionSummary(ev.filter((e) => e.condition === "independent" && e.type !== "review")),
    assisted: conditionSummary(ev.filter((e) => e.condition === "assisted")),
    capabilities: def.capabilities.map((c) => {
      const items = ev.filter((e) => e.capabilities.includes(c.id));
      return { ...c, score: items.length ? Math.round(avg(items.map((i) => i.score))) : null, count: items.length };
    }),
    evidence: [...ev].sort((a, b) => b.date.localeCompare(a.date)),
    lastUpdated: ev.length ? [...ev].sort((a, b) => b.date.localeCompare(a.date))[0].date : "",
  };
}

export function saraSkills(evidence: Evidence[] = SARA_EVIDENCE, weightSet: WeightSet = WEIGHTS) {
  return TRACK_SKILLS.map((s) => scoreSkill(s, evidence, weightSet));
}

export type Levels = Partial<Record<SkillId, number>>;

export function levelsOf(student: Student, evidence: Evidence[] = SARA_EVIDENCE): Levels {
  if (student.id !== "sara") return student.levels;
  return Object.fromEntries(saraSkills(evidence).map((s) => [s.id, s.level]));
}

export function strengthsOf(student: Student): Partial<Record<SkillId, Strength>> {
  if (student.id !== "sara") return student.strength;
  return Object.fromEntries(saraSkills().map((s) => [s.id, s.strength]));
}

// ─── Readiness & matching (one function for both) ─────────────────────────────

export interface RequirementResult extends Requirement {
  name: string;
  level: number;
  ratio: number;         // 0–1 towards target
  met: boolean;          // reached target
  critical: boolean;
  belowMin: boolean;     // critical and under the minimum
}

export interface FitResult {
  score: number;           // 0–100
  eligible: boolean;       // all critical minimums met
  rows: RequirementResult[];
  blockers: RequirementResult[];
  criticalMet: number;
  criticalTotal: number;
}

export function fit(levels: Levels, requirements: Requirement[]): FitResult {
  const totalW = requirements.reduce((a, r) => a + r.weight, 0);
  const rows = requirements.map((r) => {
    const level = levels[r.skill] ?? 0;
    const ratio = Math.min(level / r.target, 1);
    const critical = r.min !== undefined;
    return { ...r, name: SKILLS[r.skill].name, level, ratio, met: level >= r.target, critical, belowMin: critical && level < (r.min ?? 0) };
  });
  const score = Math.round((rows.reduce((a, r) => a + r.ratio * r.weight, 0) / totalW) * 100);
  const blockers = rows.filter((r) => r.belowMin);
  const crit = rows.filter((r) => r.critical);
  return { score, eligible: blockers.length === 0, rows, blockers, criticalMet: crit.length - blockers.length, criticalTotal: crit.length };
}

export function trackReadiness(levels: Levels) {
  return fit(levels, TRACK.requirements);
}

export interface RoleMatch { role: Role; fit: FitResult }

export function projectMatch(levels: Levels, project: Project): { best: RoleMatch; roles: RoleMatch[] } {
  const roles = project.roles.map((role) => ({ role, fit: fit(levels, role.requirements) }));
  const ranked = [...roles].sort((a, b) =>
    Number(b.fit.eligible) - Number(a.fit.eligible) || b.fit.score - a.fit.score);
  return { best: ranked[0], roles };
}

/** Ranking blends skill fit (75%) with on-time delivery history (25%). */
export const RANK_WEIGHTS = { fit: 0.75, reliability: 0.25 };

/** Candidates for one role: eligible first, then by the blended rank score. */
export function rankCandidates(role: Role, exclude: string[] = []) {
  return STUDENTS.filter((s) => !exclude.includes(s.id)).map((s) => {
    const f = fit(levelsOf(s), role.requirements);
    const rank = Math.round(f.score * RANK_WEIGHTS.fit + s.onTime * RANK_WEIGHTS.reliability);
    return { student: s, fit: f, reliability: s.onTime, rank };
  })
    .filter((c) => c.fit.score >= 40)
    .sort((a, b) => Number(b.fit.eligible) - Number(a.fit.eligible) || b.rank - a.rank);
}

type Candidate = ReturnType<typeof rankCandidates>[number];

/**
 * Team formation: try every assignment of eligible candidates to roles (one role
 * per student) and keep the one with the highest total rank score. Teams are
 * small, so exhaustive search is cheap and avoids greedy mistakes.
 */
export function formTeam(project: Project) {
  const pools = project.roles.map((role) => rankCandidates(role).filter((c) => c.fit.eligible));
  let best: (Candidate | undefined)[] = [];
  let bestTotal = -1;
  const walk = (i: number, used: Set<string>, acc: (Candidate | undefined)[], total: number) => {
    if (i === pools.length) {
      if (total > bestTotal) { bestTotal = total; best = [...acc]; }
      return;
    }
    const options = pools[i].filter((c) => !used.has(c.student.id));
    if (!options.length) return walk(i + 1, used, [...acc, undefined], total);
    for (const c of options) {
      used.add(c.student.id);
      walk(i + 1, used, [...acc, c], total + c.rank);
      used.delete(c.student.id);
    }
  };
  walk(0, new Set(), [], 0);
  const taken = best.filter(Boolean).map((c) => c!.student.id);
  return project.roles.map((role, i) => ({
    role,
    pick: best[i],
    alternatives: rankCandidates(role, taken).filter((c) => c.fit.eligible).slice(0, 2),
  }));
}

export function eligibleRoleCount(levels: Levels, projects: Project[]) {
  return projects.reduce((a, p) => a + p.roles.filter((r) => fit(levels, r.requirements).eligible).length, 0);
}

export function eligibleProjectCount(levels: Levels, projects: Project[]) {
  return projects.filter((p) => projectMatch(levels, p).best.fit.eligible).length;
}
