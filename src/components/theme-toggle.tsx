"use client";

import { Moon, Sun } from "lucide-react";

/** The icon follows the theme through CSS, so no state is needed. */
export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("maslak-theme", next); } catch {}
  };

  return (
    <button onClick={toggle} aria-label="تبديل الوضع الفاتح والداكن" title="تبديل الوضع"
      className="grid size-10 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink">
      <Moon className="size-[18px] dark:hidden" />
      <Sun className="hidden size-[18px] dark:block" />
    </button>
  );
}
