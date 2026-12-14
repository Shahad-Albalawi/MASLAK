import { NextResponse } from "next/server";

// Receives the session summary only. It never feeds the readiness index or the verified profile.
// The site has no student accounts yet, so sessions are saved in the student's own browser
// (src/lib/sessionHistory.ts). This endpoint validates the summary and returns it; saving on the server
// needs sign-in first (a session must belong to one student) and a database.

const MAX_BODY_BYTES = 2_000; // a summary is a few numbers; anything bigger (e.g. an image) is refused
const COUNT_FIELDS = ["trackedSeconds", "focusSeconds", "phoneCount", "drowsyCount", "awayCount", "distractedCount"] as const;

function isCount(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 1_000_000;
}

// ms since epoch, between 2020-01-01 and 2100-01-01
function isTimestamp(v: unknown): v is number {
  return typeof v === "number" && Number.isInteger(v) && v >= 1_577_836_800_000 && v <= 4_102_444_800_000;
}

export async function POST(req: Request) {
  const text = await req.text();
  if (text.length > MAX_BODY_BYTES) {
    return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  }
  let s: Record<string, unknown>;
  try {
    s = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  if (!s || typeof s !== "object" || Array.isArray(s)) {
    return NextResponse.json({ ok: false, error: "invalid_body" }, { status: 400 });
  }

  const { startedAt, endedAt, cameraUsed } = s;
  const bad: string[] = [];
  if (!isTimestamp(startedAt)) bad.push("startedAt");
  if (!isTimestamp(endedAt)) bad.push("endedAt");
  if (isTimestamp(startedAt) && isTimestamp(endedAt) && endedAt < startedAt) bad.push("endedAt<startedAt");
  if (typeof cameraUsed !== "boolean") bad.push("cameraUsed");
  for (const f of COUNT_FIELDS) if (!isCount(s[f])) bad.push(f);
  if (bad.length) {
    return NextResponse.json({ ok: false, error: "invalid_fields", fields: bad }, { status: 400 });
  }

  // Keep only the known fields, so nothing else (images, notes, ids) can ever be stored.
  const summary = {
    startedAt, endedAt, cameraUsed,
    ...Object.fromEntries(COUNT_FIELDS.map((f) => [f, s[f]])),
  };
  // Next step once sign-in exists: save `summary` to a study_sessions table linked to the student only
  // (private, never shown to companies or universities).
  return NextResponse.json({ ok: true, stored: false, summary });
}
