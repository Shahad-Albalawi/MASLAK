import { JOURNEY } from "@/components/journey";

/** The student's 12-step cycle drawn as a route on the night atlas: travelled stops are lit, the current one glows. */
export function PathRoute({ current }: { current: string }) {
  const steps = JOURNEY.flatMap((p, pi) => p.steps.map((s) => ({ s, pi })));
  const idx = Math.max(0, steps.findIndex((x) => x.s === current));
  const W = 1000, H = 170;
  const pts = steps.map((_, i) => {
    const x = W - 30 - (i * (W - 60)) / (steps.length - 1); // right to left, like the Arabic reading order
    const y = 92 + 34 * Math.sin(i * 0.85 + 0.6);
    return [x, y] as const;
  });
  // smooth curve through the stops (Catmull-Rom as cubic Béziers)
  const curve = (upTo: number) => {
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < upTo; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  };
  const phaseStart = JOURNEY.map((_, pi) => steps.findIndex((x) => x.pi === pi));

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img"
           aria-label={`رحلتك: أنت في خطوة «${steps[idx].s}»، الخطوة ${idx + 1} من ${steps.length}`}>
        <defs>
          <linearGradient id="ph-lit" x1="1" x2="0"><stop offset="0" stopColor="#FFB547" stopOpacity="0.5" /><stop offset="1" stopColor="#FFD58C" /></linearGradient>
          <filter id="ph-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        {/* the whole way, dotted */}
        <path d={curve(steps.length - 1)} fill="none" stroke="#8FA2FF" strokeOpacity="0.35" strokeWidth="2.5" strokeDasharray="1 9" strokeLinecap="round" />
        {/* the travelled part draws itself */}
        <path d={curve(idx)} fill="none" stroke="url(#ph-lit)" strokeWidth="4" strokeLinecap="round" className="route-draw" style={{ ["--len" as string]: 1400 }} />
        {pts.map(([x, y], i) => {
          const done = i < idx, on = i === idx;
          return (
            <g key={i} className="node-pop" style={{ animationDelay: `${0.25 + i * 0.12}s` }}>
              {on && <circle cx={x} cy={y} r="18" fill="#FFB547" opacity="0.5" filter="url(#ph-glow)" />}
              <circle cx={x} cy={y} r={on ? 9 : 6} fill={done || on ? "#FFB547" : "#0B1030"} stroke={done || on ? "#FFE2AA" : "#5B67A8"} strokeWidth="2.5" />
            </g>
          );
        })}
      </svg>
      {/* phase names under the route, and the current stop */}
      <div className="mt-1 grid grid-cols-4 gap-2 text-[12px]">
        {JOURNEY.map((p, pi) => {
          const done = phaseStart[pi + 1] !== undefined ? phaseStart[pi + 1] <= idx : false;
          const on = steps[idx].pi === pi;
          return (
            <div key={p.phase} className={on ? "font-semibold text-[#FFB547]" : done ? "text-[#C9D2FF]" : "text-[#7E85B0]"}>
              {p.phase}
              {on && <div className="mt-0.5 text-[13px] text-white">الآن: {steps[idx].s}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
