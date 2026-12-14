import { test } from "node:test";
import assert from "node:assert/strict";
import { estimate, along, begin, progress, settleTravel, badges, distanceKm, EMPTY_TRAVEL, type Place } from "./studyTravel.ts";

const P = (name: string, lat: number, lon: number, countryCode = "SA", country = "السعودية"): Place => ({ name, country, countryCode, lat, lon });
const jeddah = P("جدة", 21.49, 39.19), doha = P("الدوحة", 25.29, 51.53, "QA", "قطر"), makkah = P("مكة", 21.42, 39.83);

test("Jeddah to Doha: real distance, by plane, about 2 hours (the spec's example)", () => {
  const e = estimate(jeddah, doha);
  assert.ok(e.km > 1250 && e.km < 1350, String(e.km));
  assert.equal(e.mode, "flight");
  assert.ok(e.hours >= 2 && e.hours <= 2.5, String(e.hours));
});

test("short trips go by road, never under 30 minutes", () => {
  const e = estimate(jeddah, makkah);
  assert.equal(e.mode, "road");
  assert.equal(e.hours, 0.75); // about 67 km at 80 km/h
  assert.equal(estimate(jeddah, jeddah).hours, 0.5);
});

test("the route point at t=0 and t=1 are the two cities, and the middle is on the way", () => {
  assert.deepEqual(along(jeddah, doha, 0).map((v) => +v.toFixed(3)), [21.49, 39.19]);
  assert.deepEqual(along(jeddah, doha, 1).map((v) => +v.toFixed(3)), [25.29, 51.53]);
  const [lat, lon] = along(jeddah, doha, 0.5);
  const half = distanceKm(jeddah, { lat, lon });
  assert.ok(Math.abs(half - distanceKm(jeddah, doha) / 2) < 1);
});

test("only verified focus time moves the journey; arrival writes history and a country badge", () => {
  let s = begin(EMPTY_TRAVEL, jeddah, doha, 100, 1);
  const need = s.journey!.est.hours * 3600;
  assert.equal(progress(s, 100), 0);
  assert.equal(progress(s, 100 + need / 2), 0.5);
  assert.equal(settleTravel(s, 100 + need / 2), s);
  s = settleTravel(s, 100 + need, 2);
  assert.equal(s.journey, null);
  assert.equal(s.home?.name, "الدوحة");
  assert.equal(s.history.length, 1);
  assert.deepEqual(badges(s).map((b) => b.code), ["QA"]);
});

test("a trip just past the road limit is a short flight, not a long drive", () => {
  const dubai = P("دبي", 25.2, 55.27, "AE", "الإمارات");
  const e = estimate(doha, dubai);
  assert.equal(e.mode, "flight");
  assert.equal(e.hours, 1.25);
});

test("studying after arriving uncovers the country's places, one per 30 minutes", async () => {
  const { unlockedCount, secondsIn } = await import("./studyTravel.ts");
  let s = begin(EMPTY_TRAVEL, jeddah, doha, 0);
  const need = s.journey!.est.hours * 3600;
  assert.equal(unlockedCount(s, "QA", 0, 5), 0);               // not there yet
  s = settleTravel(s, need);
  assert.equal(unlockedCount(s, "QA", need, 5), 1);            // arrival opens the first place
  assert.equal(unlockedCount(s, "QA", need + 3600, 5), 3);     // +1 h -> two more
  s = begin(s, doha, jeddah, need + 3600);                     // leaving closes the stay
  assert.equal(secondsIn(s, "QA", need + 99 * 3600), 3600);
  assert.equal(unlockedCount(s, "QA", need + 99 * 3600, 5), 3);
});
