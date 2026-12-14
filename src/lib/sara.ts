// Derived view of the demo student. Everything comes from the scoring engine.
import { PROJECTS, STUDENTS, PAYOUTS, PLATFORM_FEE, SARA_EVIDENCE } from "./data";
import { saraSkills, levelsOf, trackReadiness, projectMatch, eligibleRoleCount } from "./scoring";

export const SARA = STUDENTS[0];
export const skills = saraSkills();
export const levels = levelsOf(SARA);
export const readiness = trackReadiness(levels);

export const matches = PROJECTS.map((p) => ({ project: p, ...projectMatch(levels, p) }))
  .sort((a, b) => Number(b.best.fit.eligible) - Number(a.best.fit.eligible) || b.best.fit.score - a.best.fit.score);

export const eligibleRoles = eligibleRoleCount(levels, PROJECTS);

export const earnings = (() => {
  const gross = PAYOUTS.reduce((a, p) => a + p.gross, 0);
  const fee = gross * PLATFORM_FEE;
  return { gross, fee, net: gross - fee, avgRating: PAYOUTS.reduce((a, p) => a + p.rating, 0) / PAYOUTS.length };
})();

export const recentEvidence = [...SARA_EVIDENCE].sort((a, b) => b.date.localeCompare(a.date));

/** Six-month history of the track readiness and average skill level (synthetic). */
export const HISTORY = {
  labels: ["أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر"],
  readiness: [31, 38, 45, 53, 62, readiness.score],
  avgSkill: [24, 29, 34, 40, 45, Math.round(skills.reduce((a, s) => a + s.level, 0) / skills.length)],
};

/** Levels 30 days ago (synthetic), used for the Twin's "before" overlay. */
export const PREV_LEVELS: Record<string, number> = { python: 57, pandas: 49, sql: 30, viz: 48, powerbi: 12, comm: 72 };
