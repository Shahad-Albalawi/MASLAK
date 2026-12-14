import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

/** "2026-09-21" → "21 سبتمبر 2026" */
export function formatDate(iso: string, withYear = true) {
  const [y, m, d] = iso.split("-").map(Number);
  return withYear ? `${d} ${MONTHS[m - 1]} ${y}` : `${d} ${MONTHS[m - 1]}`;
}

export function sar(n: number) {
  return `${Math.round(n).toLocaleString("en-US")} ر.س`;
}

// Numbers with a symbol ("41%", "+12") placed after Arabic text get reordered by
// the Unicode bidi algorithm (they become Arabic numbers and the symbol flips
// to the wrong side, e.g. "%41"). Wrapping them in LRI…PDI isolates them.
const LRI = "\u2066", PDI = "\u2069";

/** "41%" that always renders correctly inside Arabic text. */
export function pc(n: number | string | undefined) {
  return `${LRI}${n}%${PDI}`;
}

/** Signed number ("+12" / "−3") that renders correctly inside Arabic text. */
export function sg(n: number | string | undefined) {
  return `${LRI}${n}${PDI}`;
}

/** The demo's "today" so every relative date stays stable. */
export const TODAY = "2026-09-27";

export function daysAgo(iso: string) {
  const ms = new Date(TODAY).getTime() - new Date(iso).getTime();
  return Math.round(ms / 86_400_000);
}
