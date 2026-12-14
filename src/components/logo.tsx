import Link from "next/link";

/** «مسلك» mark: a path that bends upward into a verified node. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <defs>
        <linearGradient id="lm" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#0B1030" />
          <stop offset="100%" stopColor="#1F2A6B" />
        </linearGradient>
      </defs>
      {/* a night tile: the path rises from the start dot to a lamp-lit destination */}
      <rect width="32" height="32" rx="9" fill="url(#lm)" />
      <path d="M8 23 L8 17 Q8 13 12 13 L17 13" fill="none" stroke="#C9D2FF" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0.1 3.6" />
      <circle cx="21.5" cy="13" r="4.2" fill="none" stroke="#FFB547" strokeWidth="2.4" />
      <circle cx="21.5" cy="13" r="1.4" fill="#FFB547" />
      <circle cx="8" cy="23" r="1.8" fill="#C9D2FF" />
    </svg>
  );
}

export function Logo({ compact, light }: { compact?: boolean; light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="مسلك — الصفحة الرئيسية">
      <LogoMark />
      {!compact && (
        <span className="flex items-baseline gap-1.5">
          <span className={`font-display text-[22px] font-bold ${light ? "text-white" : "text-ink"}`}>مسلك</span>
          <span className={`ltr text-[10px] font-semibold tracking-[0.2em] ${light ? "text-white/50" : "text-faint"}`}>MASLAK</span>
        </span>
      )}
    </Link>
  );
}
