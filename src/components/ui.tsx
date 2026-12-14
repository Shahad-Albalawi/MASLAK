import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Strength } from "@/lib/data";
import { ShieldCheck, Info } from "lucide-react";

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-card border border-line bg-surface shadow-card", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle, action, icon }: {
  title: React.ReactNode; subtitle?: React.ReactNode; action?: React.ReactNode; icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-5">
      <div className="flex items-start gap-3">
        {icon && <div className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">{icon}</div>}
        <div>
          <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

type Tone = "primary" | "evidence" | "earn" | "warn" | "risk" | "info" | "neutral";

const TONES: Record<Tone, string> = {
  primary: "bg-primary-soft text-primary-ink",
  evidence: "bg-evidence-soft text-evidence",
  earn: "bg-earn-soft text-earn",
  warn: "bg-warn-soft text-warn",
  risk: "bg-risk-soft text-risk",
  info: "bg-info-soft text-info",
  neutral: "bg-surface-2 text-muted",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium", TONES[tone], className)}>
      {children}
    </span>
  );
}

export function SkillChip({ children, missing }: { children: React.ReactNode; missing?: boolean }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-medium",
      missing ? "border-dashed border-risk/40 text-risk" : "border-line bg-surface-2 text-ink",
    )}>
      {children}
    </span>
  );
}

const STRENGTH_TONE: Record<Strength, Tone> = { "قوية": "evidence", "متوسطة": "info", "محدودة": "warn" };

export function StrengthBadge({ strength, title }: { strength: Strength; title?: string }) {
  const bars = strength === "قوية" ? 3 : strength === "متوسطة" ? 2 : 1;
  return (
    <span title={title} className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", TONES[STRENGTH_TONE[strength]])}>
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3].map((i) => (
          <span key={i} className={cn("w-[3px] rounded-full bg-current", i > bars && "opacity-25")} style={{ height: 4 + i * 2 }} />
        ))}
      </span>
      أدلة {strength}
    </span>
  );
}

export function PreliminaryBadge() {
  return (
    <Badge tone="warn" className="gap-1">
      <Info className="size-3" /> تقدير أولي
    </Badge>
  );
}

export function VerifiedBadge({ by }: { by?: string }) {
  return (
    <Badge tone="evidence" className="gap-1">
      <ShieldCheck className="size-3.5" /> {by ? `موثّق — ${by}` : "موثّق بالأدلة"}
    </Badge>
  );
}

type BtnVariant = "primary" | "secondary" | "ghost" | "earn";

const BTN: Record<BtnVariant, string> = {
  primary: "bg-primary text-white shadow-[0_8px_20px_-8px_var(--primary)] hover:brightness-110 dark:text-[#0a0e23]",
  secondary: "border border-line-strong bg-surface text-ink hover:bg-surface-2",
  ghost: "text-muted hover:bg-surface-2 hover:text-ink",
  earn: "bg-earn text-white hover:brightness-110 dark:text-[#0a0e23]",
};

export function Button({ href, variant = "primary", size = "md", className, children, ...rest }: {
  href?: string; variant?: BtnVariant; size?: "sm" | "md" | "lg"; className?: string; children: React.ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = cn(
    "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition active:scale-[.98] disabled:opacity-45 disabled:pointer-events-none",
    size === "sm" && "h-8 px-3 text-[13px]",
    size === "md" && "h-10 px-4 text-sm",
    size === "lg" && "h-12 px-6 text-[15px]",
    BTN[variant], className,
  );
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button className={cls} {...rest}>{children}</button>;
}

export function Progress({ value, tone = "primary", className, marker }: { value: number; tone?: Tone; className?: string; marker?: number }) {
  const color = { primary: "bg-primary", evidence: "bg-evidence", earn: "bg-earn", warn: "bg-warn", risk: "bg-risk", info: "bg-info", neutral: "bg-faint" }[tone];
  return (
    <div className={cn("relative h-2 w-full overflow-visible rounded-full bg-surface-2", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-500", color)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      {marker !== undefined && (
        <span className="absolute -top-1 h-4 w-0.5 rounded-full bg-ink/60" style={{ insetInlineStart: `${marker}%` }} title={`المستهدف ${marker}%`} />
      )}
    </div>
  );
}

export function Ring({ value, size = 64, stroke = 6, tone = "primary", label, sub }: {
  value: number; size?: number; stroke?: number; tone?: Tone; label?: React.ReactNode; sub?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = { primary: "var(--primary)", evidence: "var(--evidence)", earn: "var(--earn)", warn: "var(--warn)", risk: "var(--risk)", info: "var(--info)", neutral: "var(--faint)" }[tone];
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${(c * Math.max(0, Math.min(100, value))) / 100} ${c}`} className="transition-[stroke-dasharray] duration-700" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center leading-none">
        <div>
          <div className="num font-semibold text-ink" style={{ fontSize: size * 0.24 }}>{label ?? `${value}%`}</div>
          {sub && <div className="mt-1 text-[10px] text-muted">{sub}</div>}
        </div>
      </div>
    </div>
  );
}

export function matchTone(score: number, eligible = true): Tone {
  if (!eligible) return "neutral";
  if (score >= 80) return "evidence";
  if (score >= 60) return "primary";
  return "warn";
}

export function Avatar({ initials, color, size = 36 }: { initials: string; color: string; size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full font-semibold text-white"
      style={{ width: size, height: size, fontSize: size * 0.42, background: `linear-gradient(135deg, ${color}, color-mix(in oklab, ${color} 60%, #000))` }}>
      {initials}
    </span>
  );
}

export function PageHeader({ eyebrow, title, subtitle, actions }: {
  eyebrow?: React.ReactNode; title: React.ReactNode; subtitle?: React.ReactNode; actions?: React.ReactNode;
}) {
  return (
    <div className="rise mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {/* a short route mark: every page is a stop on the student's path */}
        <div className="mb-2 flex items-center gap-2 text-[13px] font-medium text-lamp">
          <span className="size-2 rounded-full bg-lamp shadow-[0_0_0_4px_var(--lamp-soft)]" />
          <span className="route-dots h-1 w-8 text-lamp/60" />
          {eyebrow && <span>{eyebrow}</span>}
        </div>
        <h1 className="font-display text-[28px] font-bold leading-tight text-ink md:text-[36px]">{title}</h1>
        {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Stat({ label, value, sub, tone, icon }: { label: string; value: React.ReactNode; sub?: React.ReactNode; tone?: "earn" | "evidence"; icon?: React.ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between text-[13px] text-muted">
        {label}
        {icon && <span className="text-faint">{icon}</span>}
      </div>
      <div className={cn("num mt-2 text-[26px] font-bold leading-none", tone === "earn" ? "text-earn" : tone === "evidence" ? "text-evidence" : "text-ink")}>{value}</div>
      {sub && <div className="mt-2 text-xs text-muted">{sub}</div>}
    </Card>
  );
}

export function DemoNote({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] text-faint">بيانات تجريبية · {children}</p>;
}

/** Secondary content, closed by default: the page shows the essentials, details are one click away. */
export function Fold({ title, hint = "عرض", children, className }: { title: React.ReactNode; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <details className={cn("group rounded-card border border-line bg-surface shadow-soft", className)}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-[15px] font-semibold text-ink">
        <span className="flex items-center gap-2">{title}</span>
        <span className="text-[12px] font-normal text-primary group-open:hidden">{hint}</span>
        <span className="hidden text-[12px] font-normal text-faint group-open:inline">إخفاء</span>
      </summary>
      <div className="border-t border-line">{children}</div>
    </details>
  );
}
