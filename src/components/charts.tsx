import { pc } from "@/lib/utils";

// Hand-drawn SVG charts. Charts render LTR internally (geometry), labels stay Arabic.

export function Radar({ axes, series, size = 360, showLabels = true }: {
  axes: string[];
  series: { values: number[]; color: string; dashed?: boolean; fill?: boolean; label: string }[];
  size?: number;
  showLabels?: boolean;
}) {
  const pad = showLabels ? 64 : 10;
  const c = size / 2;
  const R = c - pad;
  const n = axes.length;
  const pt = (i: number, v: number) => {
    const a = (-90 + (i * 360) / n) * (Math.PI / 180);
    return [c + Math.cos(a) * (R * v) / 100, c + Math.sin(a) * (R * v) / 100] as const;
  };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).map((x) => x.toFixed(1)).join(",")).join(" ");
  const id = `rg-${size}-${showLabels ? 1 : 0}`;

  return (
    <svg viewBox={`0 0 ${size} ${size}`} width="100%" style={{ maxWidth: size, direction: "ltr", overflow: "visible" }} role="img"
      aria-label={series.map((s) => `${s.label}: ${axes.map((a, i) => `${a} ${pc(s.values[i])}`).join("، ")}`).join(" — ")}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.30" />
          <stop offset="100%" stopColor="var(--primary-2)" stopOpacity="0.06" />
        </radialGradient>
      </defs>
      {[25, 50, 75, 100].map((r) => (
        <polygon key={r} points={poly(Array(n).fill(r))} fill={r === 100 ? "var(--surface-2)" : "none"} fillOpacity={0.5} stroke="var(--line)" strokeWidth={1} />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--line)" />;
      })}
      {series.map((s, si) => (
        <g key={si}>
          <polygon points={poly(s.values)} fill={s.fill ? `url(#${id})` : "none"} stroke={s.color} strokeWidth={s.dashed ? 1.5 : 2.25}
            strokeDasharray={s.dashed ? "5 4" : undefined} strokeLinejoin="round" style={{ transition: "all .5s" }} />
          {!s.dashed && s.values.map((v, i) => {
            const [x, y] = pt(i, v);
            return <circle key={i} cx={x} cy={y} r={4} fill="var(--surface)" stroke={s.color} strokeWidth={2} />;
          })}
        </g>
      ))}
      {showLabels && axes.map((a, i) => {
        const [x, y] = pt(i, 100);
        const dx = x - c;
        const anchor = Math.abs(dx) < 6 ? "middle" : dx > 0 ? "start" : "end";
        const ox = anchor === "start" ? 10 : anchor === "end" ? -10 : 0;
        const oy = y < c - 4 ? -14 : y > c + 4 ? 18 : 0;
        return (
          <g key={a}>
            <text x={x + ox} y={y + oy} textAnchor={anchor} fontSize={13} fontWeight={500} fill="var(--ink)" style={{ fontFamily: "var(--font-sans)" }}>{a}</text>
            <text x={x + ox} y={y + oy + 16} textAnchor={anchor} fontSize={13} fontWeight={700} fill="var(--primary)" className="num">{pc(series[0].values[i])}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function LineChart({ labels, series, height = 220 }: {
  labels: string[];
  series: { values: number[]; color: string; label: string }[];
  height?: number;
}) {
  const W = 640, H = height, pl = 36, pr = 16, pt = 16, pb = 30;
  const step = (W - pl - pr) / (labels.length - 1);
  // RTL reading: first month on the right.
  const X = (i: number) => W - pr - i * step;
  const Y = (v: number) => pt + ((100 - v) / 100) * (H - pt - pb);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ direction: "ltr" }} role="img"
      aria-label={series.map((s) => `${s.label}: ${s.values.join("، ")}`).join(" — ")}>
      <defs>
        {series.map((s, i) => (
          <linearGradient key={i} id={`lg-${i}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={s.color} stopOpacity={0.18} />
            <stop offset="100%" stopColor={s.color} stopOpacity={0} />
          </linearGradient>
        ))}
      </defs>
      {[0, 25, 50, 75, 100].map((v) => (
        <g key={v}>
          <line x1={pl} x2={W - pr} y1={Y(v)} y2={Y(v)} stroke="var(--line)" strokeDasharray={v === 0 ? undefined : "3 4"} />
          <text x={pl - 8} y={Y(v) + 4} fontSize={11} textAnchor="end" fill="var(--faint)" className="num">{v}</text>
        </g>
      ))}
      {labels.map((l, i) => (
        <text key={l} x={X(i)} y={H - 8} fontSize={11} textAnchor="middle" fill="var(--muted)" style={{ fontFamily: "var(--font-sans)" }}>{l}</text>
      ))}
      {series.map((s, si) => {
        const pts = s.values.map((v, i) => `${X(i)},${Y(v)}`).join(" ");
        const area = `${X(0)},${Y(0)} ${pts} ${X(s.values.length - 1)},${Y(0)}`;
        const last = s.values.length - 1;
        return (
          <g key={si}>
            <polygon points={area} fill={`url(#lg-${si})`} />
            <polyline points={pts} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
            {s.values.map((v, i) => <circle key={i} cx={X(i)} cy={Y(v)} r={i === last ? 5 : 3} fill={i === last ? s.color : "var(--surface)"} stroke={s.color} strokeWidth={2} />)}
            <text x={X(last) - 10} y={Y(s.values[last]) + 4} fontSize={13} fontWeight={700} textAnchor="end" fill={s.color} className="num">{pc(s.values[last])}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** Horizontal stacked bar showing each evidence component's contribution. */
export function ContributionBar({ parts, height = 10 }: { parts: { value: number; color: string; label: string }[]; height?: number }) {
  return (
    <div className="flex w-full overflow-hidden rounded-full bg-surface-2" style={{ height }}>
      {parts.map((p, i) => (
        <div key={i} title={`${p.label}: ${p.value.toFixed(1)}`} style={{ width: `${p.value}%`, background: p.color }}
          className="h-full border-l-2 border-surface first:border-l-0" />
      ))}
    </div>
  );
}

export const COMPONENT_COLORS: Record<string, string> = {
  project: "var(--primary)",
  challenge: "var(--primary-2)",
  test: "var(--info)",
  review: "var(--evidence)",
  task: "var(--info)",
};
