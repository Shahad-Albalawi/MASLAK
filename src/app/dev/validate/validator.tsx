"use client";

import { useState } from "react";
import { PRACTICALS } from "@/lib/practicals";
import { runPython, runSql } from "@/lib/runners";
import { SOLUTIONS } from "./solutions";

type Row = { key: string; solution: string; starter: string };

/** Runs every reference solution (must pass) and every starter (must not pass). */
export function Validator() {
  const [rows, setRows] = useState<Row[]>([]);
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true); setRows([]);
    for (const p of PRACTICALS) {
      for (const [ti, t] of p.tasks.entries()) {
        const prelude = p.chain ? p.tasks.slice(0, ti).map((x) => SOLUTIONS[`${p.courseId}:${x.id}`]).join("\n\n") : undefined;
        const key = `${p.courseId}:${t.id}`;
        const exec = async (code: string) => {
          if (p.runtime === "python") {
            const r = await runPython({ setup: p.setup, prelude, code, tests: t.tests, packages: p.packages });
            return r.ok && r.passed ? "PASS" : `FAIL ${r.error ?? r.message ?? ""}`;
          }
          const r = await runSql({ schema: p.setup ?? "", code, expected: t.expected, ordered: t.ordered });
          return r.ok && r.passed ? "PASS" : `FAIL ${r.error ?? r.message ?? ""}`;
        };
        const solution = SOLUTIONS[key] ? await exec(SOLUTIONS[key]) : "MISSING";
        const starter = await exec(t.starter);
        setRows((rs) => [...rs, { key, solution, starter }]);
      }
    }
    setRunning(false);
  };

  const ok = rows.length > 0 && rows.every((r) => r.solution === "PASS" && r.starter !== "PASS");
  return (
    <div dir="ltr" className="p-8 font-mono text-[13px]">
      <button id="run-validation" onClick={run} disabled={running} className="rounded bg-black px-4 py-2 text-white">{running ? "Running…" : "Run validation"}</button>
      <div id="summary" className="mt-4 font-bold">{rows.length ? (ok ? `ALL OK (${rows.length} tasks)` : "PROBLEMS FOUND") : ""}</div>
      <table className="mt-4">
        <tbody>{rows.map((r) => <tr key={r.key}><td className="pr-6">{r.key}</td><td className="pr-6">solution: {r.solution}</td><td>starter: {r.starter.slice(0, 90)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
