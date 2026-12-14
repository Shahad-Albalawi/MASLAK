"use client";

// In-browser code runners for the practical tests. Nothing is sent to a server:
// Python runs in Pyodide (WebAssembly CPython) and SQL runs in sql.js (SQLite).

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.29.5/full/";
const SQLJS_URL = "https://cdn.jsdelivr.net/npm/sql.js@1.14.2/dist/";

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.appendChild(s);
  });
}

// ─── Python ──────────────────────────────────────────────────────────────────

interface PyProxy { toJs(opts?: object): unknown; destroy(): void }
interface Pyodide {
  loadPackage(names: string[]): Promise<void>;
  runPythonAsync(code: string, opts?: { globals?: unknown }): Promise<unknown>;
  globals: { get(name: string): unknown };
  toPy(v: unknown): unknown;
}
declare global { interface Window { loadPyodide?: (o: { indexURL: string }) => Promise<Pyodide> } }

let pyodide: Promise<Pyodide> | null = null;
const loaded = new Set<string>();

export async function getPython(packages: string[] = []) {
  if (!pyodide) {
    pyodide = loadScript(`${PYODIDE_URL}pyodide.js`).then(() => window.loadPyodide!({ indexURL: PYODIDE_URL }));
  }
  const py = await pyodide;
  const missing = packages.filter((p) => !loaded.has(p));
  if (missing.length) {
    await py.loadPackage(missing);
    missing.forEach((p) => loaded.add(p));
  }
  return py;
}

export interface RunResult {
  ok: boolean;
  stdout: string;
  error?: string;
  images: string[];          // base64 PNGs of matplotlib figures
  passed?: boolean;          // set when tests ran
  message?: string;          // test failure message
}

// A Python harness that runs setup + user code (+ optional tests) in a fresh
// namespace, captures stdout, turns figures into PNGs and reports cleanly.
const HARNESS = `
import sys, io, json, traceback, base64
def __maslak_run(setup, prelude, user, tests):
    ns = {"__name__": "__main__"}
    out = io.StringIO()
    old = sys.stdout
    sys.stdout = out
    res = {"ok": True, "error": None, "passed": None, "message": None, "images": []}
    try:
        try:
            import matplotlib
            matplotlib.use("agg")
            import matplotlib.pyplot as plt
            plt.close("all")
        except Exception:
            plt = None
        exec(compile(setup, "<setup>", "exec"), ns)
        if prelude:
            try:
                exec(compile(prelude, "<earlier tasks>", "exec"), ns)
            except Exception as e:
                res["ok"] = False
                res["error"] = f"Your code from an earlier task raised {type(e).__name__}: {e}. Fix that task first."
                raise StopIteration
        try:
            exec(compile(user, "<your code>", "exec"), ns)
        except Exception as e:
            res["ok"] = False
            tb = traceback.extract_tb(e.__traceback__)
            line = getattr(e, "lineno", None) if isinstance(e, SyntaxError) else next((f.lineno for f in reversed(tb) if f.filename == "<your code>"), None)
            res["error"] = f"{type(e).__name__}: {e}" + (f"  (line {line})" if line else "")
        if res["ok"] and tests:
            try:
                exec(compile(tests, "<checks>", "exec"), ns)
                res["passed"] = True
            except AssertionError as e:
                res["passed"] = False
                res["message"] = str(e) or "A check did not pass."
            except Exception as e:
                res["passed"] = False
                res["message"] = f"{type(e).__name__}: {e}"
        if plt is not None:
            for n in plt.get_fignums():
                buf = io.BytesIO()
                plt.figure(n).savefig(buf, format="png", dpi=90, bbox_inches="tight")
                res["images"].append(base64.b64encode(buf.getvalue()).decode())
    except StopIteration:
        pass
    finally:
        sys.stdout = old
    res["stdout"] = out.getvalue()[-6000:]
    return json.dumps(res)
`;

let harnessReady = false;

export async function runPython(opts: { setup?: string; prelude?: string; code: string; tests?: string; packages?: string[] }): Promise<RunResult> {
  const py = await getPython(opts.packages);
  if (!harnessReady) { await py.runPythonAsync(HARNESS); harnessReady = true; }
  const fn = py.globals.get("__maslak_run") as ((a: string, b: string, c: string, d: string) => string) & PyProxy;
  const raw = fn(opts.setup ?? "", opts.prelude ?? "", opts.code, opts.tests ?? "");
  const r = JSON.parse(raw);
  return { ok: r.ok, stdout: r.stdout, error: r.error ?? undefined, images: r.images, passed: r.passed ?? undefined, message: r.message ?? undefined };
}

// ─── SQL ─────────────────────────────────────────────────────────────────────

interface SqlDb { exec(sql: string): { columns: string[]; values: unknown[][] }[]; close(): void }
interface SqlJs { Database: new () => SqlDb }
declare global { interface Window { initSqlJs?: (o: { locateFile: (f: string) => string }) => Promise<SqlJs> } }

let sqljs: Promise<SqlJs> | null = null;

async function getSql() {
  if (!sqljs) sqljs = loadScript(`${SQLJS_URL}sql-wasm.js`).then(() => window.initSqlJs!({ locateFile: (f) => SQLJS_URL + f }));
  return sqljs;
}

export interface SqlTable { columns: string[]; rows: unknown[][] }

export interface SqlResult {
  ok: boolean;
  table?: SqlTable;
  error?: string;
  passed?: boolean;
  message?: string;
}

const norm = (v: unknown) => (typeof v === "number" ? Math.round(v * 100) / 100 : v === null ? null : String(v).trim());

/** Runs the student's query on a fresh database; optionally compares it with the expected query. */
export async function runSql(opts: { schema: string; code: string; expected?: string; ordered?: boolean }): Promise<SqlResult> {
  const SQL = await getSql();
  const db = new SQL.Database();
  try {
    db.exec(opts.schema);
    let res;
    try {
      res = db.exec(opts.code);
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
    const last = res[res.length - 1];
    const table: SqlTable = last ? { columns: last.columns, rows: last.values } : { columns: [], rows: [] };
    if (!opts.expected) return { ok: true, table };

    const exp = db.exec(opts.expected).pop()!;
    const a = table.rows.map((r) => r.map(norm)), b = exp.values.map((r) => r.map(norm));
    if (table.columns.length !== exp.columns.length)
      return { ok: true, table, passed: false, message: `Expected ${exp.columns.length} columns (${exp.columns.join(", ")}), got ${table.columns.length}.` };
    if (a.length !== b.length)
      return { ok: true, table, passed: false, message: `Expected ${b.length} rows, got ${a.length}.` };
    const key = (r: unknown[]) => JSON.stringify(r);
    const A = opts.ordered ? a.map(key) : a.map(key).sort(), B = opts.ordered ? b.map(key) : b.map(key).sort();
    const bad = A.findIndex((x, i) => x !== B[i]);
    if (bad !== -1)
      return { ok: true, table, passed: false, message: opts.ordered && [...A].sort().join() === [...B].sort().join() ? "The values are right, but the order is not." : "Some values don't match the expected result." };
    return { ok: true, table, passed: true };
  } finally {
    db.close();
  }
}
