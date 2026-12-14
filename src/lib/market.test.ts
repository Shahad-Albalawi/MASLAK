import { test } from "node:test";
import assert from "node:assert/strict";
import { checkProject, checkApplication, sharedSkills, type ProjectInput } from "./market.ts";

const base: ProjectInput = { title: "لوحة مبيعات شهرية", summary: "نحتاج لوحة تعرض مبيعات الفروع الأربعة شهريًا مع مقارنة بالسنة السابقة.", deliverables: "", skills: ["Power BI"], budget: 3000, weeks: 3, mode: "فريق", level: "متوسط", seats: 3 };

test("a good project passes trimmed, and a solo project has one seat", () => {
  const r = checkProject({ ...base, title: "  لوحة مبيعات  ", skills: ["SQL", " SQL ", "", "Excel"] });
  assert.ok(r.ok);
  if (r.ok) { assert.equal(r.value.title, "لوحة مبيعات"); assert.deepEqual(r.value.skills, ["SQL", "Excel"]); }
  const solo = checkProject({ ...base, mode: "فردي", seats: 4 });
  assert.ok(solo.ok && solo.value.seats === 1);
});

test("missing or out-of-range fields give a clear Arabic message", () => {
  assert.equal(checkProject({ ...base, summary: "قصير" }).ok, false);
  assert.equal(checkProject({ ...base, skills: [] }).ok, false);
  assert.equal(checkProject({ ...base, weeks: 40 }).ok, false);
  assert.equal(checkProject({ ...base, budget: -5 }).ok, false);
  const r = checkProject({ ...base, title: "ab" });
  assert.ok(!r.ok && r.error.includes("عنوان"));
});

test("applications need a short note and well-formed links", () => {
  assert.equal(checkApplication({ note: "مهتمة", links: "", contact: "" }).ok, false);
  assert.equal(checkApplication({ note: "عملت على لوحتين في Power BI لمشروع التخرج", links: "github.com/x", contact: "" }).ok, false);
  assert.equal(checkApplication({ note: "عملت على لوحتين في Power BI لمشروع التخرج", links: "https://github.com/x https://x.dev/p", contact: "" }).ok, true);
});

test("shared skills ignore case", () => {
  assert.deepEqual(sharedSkills(["Power BI", "SQL"], ["sql", "Python"]), ["SQL"]);
});
