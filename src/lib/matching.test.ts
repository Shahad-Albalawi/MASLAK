import { test } from "node:test";
import assert from "node:assert/strict";
import { rank, score, norm, cleanCard, type MatchCard } from "./matching.ts";

const card = (id: string, over: Partial<MatchCard> = {}): MatchCard => ({
  user_id: id, name: id, university: "", major: "", country: "", subjects: [], times: [], langs: [], goal: "", visible: true, ...over,
});

test("spelling differences in Arabic do not hide a shared subject", () => {
  assert.equal(norm("الذكاء الإصطناعي"), norm("الذكاء الاصطناعي"));
  const m = score(card("a", { subjects: ["الذكاء الاصطناعي"] }), card("b", { subjects: ["الذكاء الإصطناعي "] }));
  assert.equal(m.shared.length, 1);
});

test("more shared subjects and times rank higher, with readable reasons", () => {
  const me = card("me", { subjects: ["Python", "الإحصاء"], times: ["evening"], langs: ["ar"], major: "علوم الحاسب" });
  const best = card("best", { subjects: ["python", "الإحصاء"], times: ["evening"], langs: ["ar"], major: "علوم الحاسب" });
  const some = card("some", { subjects: ["Python"], times: ["morning"] });
  const none = card("none", { subjects: ["التاريخ"], times: ["morning"] });
  const r = rank(me, [none, some, best]);
  assert.deepEqual(r.map((m) => m.card.user_id), ["best", "some"]);
  assert.equal(r[0].score, 95);
  assert.ok(r[0].reasons.some((x) => x.includes("نفس التخصص")));
  assert.ok(r[0].reasons.some((x) => x.includes("المساء")));
});

test("hidden cards and the student herself are never suggested", () => {
  const me = card("me", { subjects: ["Python"] });
  const r = rank(me, [me, card("hidden", { subjects: ["Python"], visible: false })]);
  assert.equal(r.length, 0);
});

test("cards are trimmed to the allowed size and values", () => {
  const c = cleanCard({ ...card("x"), name: "  " + "n".repeat(60), subjects: Array(20).fill(0).map((_, i) => `s${i}`), times: ["evening", "hack"], langs: ["xx", "en"] });
  assert.equal(c.name.length, 40);
  assert.equal(c.subjects.length, 12);
  assert.deepEqual(c.times, ["evening"]);
  assert.deepEqual(c.langs, ["en"]);
});
