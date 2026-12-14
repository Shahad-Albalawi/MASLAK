"use client";
// The signed-in person in the top bar, and the quiet sync of her data between devices.
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LogIn, LogOut, UserRound } from "lucide-react";
import { Avatar } from "@/components/ui";
import { cloudEnabled, getAuth, getServerAuth, subscribeAuth, supabase, type Role } from "@/lib/cloud/supabase";
import { clearLocal, pullAll, pushChanged } from "@/lib/cloud/sync";

export const ROLE_AR: Record<Role, string> = { student: "طالب", company: "شركة", supervisor: "مشرف" };

export function useAuth() {
  return useSyncExternalStore(subscribeAuth, getAuth, getServerAuth);
}

/** Pull the account's data once per page load, then upload changes every few seconds. */
function CloudSync({ userId }: { userId: string }) {
  useEffect(() => {
    let alive = true;
    let timer = 0;
    pullAll(userId).then((changed) => {
      if (!alive) return;
      const once = "maslak-sync-reloaded";
      if (changed && sessionStorage.getItem(once) !== userId) {
        sessionStorage.setItem(once, userId);   // at most one reload per sign-in
        location.reload();
        return;
      }
      pushChanged(userId);
      timer = window.setInterval(() => pushChanged(userId), 5000);
    });
    const flush = () => { if (document.visibilityState === "hidden") pushChanged(userId); };
    document.addEventListener("visibilitychange", flush);
    return () => { alive = false; window.clearInterval(timer); document.removeEventListener("visibilitychange", flush); };
  }, [userId]);
  return null;
}

export async function signOut() {
  const sb = supabase();
  const uid = getAuth().session?.user.id;
  if (uid) await pushChanged(uid).catch(() => {});
  await sb?.auth.signOut();
  clearLocal();
  // a full page load on purpose: nothing of the signed-out account stays in memory
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  location.href = "/";
}

/** Right side of the top bar: the demo person when no one is signed in, otherwise the account. */
export function Account({ demo }: { demo: { i: string; c: string; n: string; d: string } }) {
  const { ready, session, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  if (!cloudEnabled || !ready) {
    return (
      <div className="hidden items-center gap-2.5 md:flex">
        <Avatar initials={demo.i} color={demo.c} />
        <div className="leading-tight">
          <div className="text-[13px] font-semibold text-ink">{demo.n}</div>
          <div className="text-[11px] text-muted">{demo.d}</div>
        </div>
      </div>
    );
  }
  if (!session) {
    return (
      <Link href="/login" className="flex h-10 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-[13px] font-semibold text-white hover:opacity-90 dark:text-[#0a0e23]">
        <LogIn className="size-4" /> دخول
      </Link>
    );
  }
  const name = profile?.name || session.user.email?.split("@")[0] || "حسابي";
  return (
    <div ref={box} className="relative">
      <CloudSync userId={session.user.id} />
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu"
        className="flex items-center gap-2.5 rounded-xl p-1 hover:bg-surface-2">
        <Avatar initials={name.slice(0, 1)} color="#2E46C4" />
        <div className="hidden text-right leading-tight md:block">
          <div className="text-[13px] font-semibold text-ink">{name}</div>
          <div className="text-[11px] text-muted">{ROLE_AR[profile?.role ?? "student"]}{profile?.org ? ` · ${profile.org}` : ""}</div>
        </div>
      </button>
      {open && (
        <div role="menu" className="absolute left-0 top-12 z-40 w-56 rounded-2xl border border-line bg-surface p-1.5 shadow-float">
          <div className="truncate px-3 py-2 text-[12px] text-muted" dir="ltr">{session.user.email}</div>
          <Link role="menuitem" href="/account" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2 text-[14px] text-ink hover:bg-surface-2">
            <UserRound className="size-4" /> حسابي
          </Link>
          <button role="menuitem" onClick={signOut} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[14px] text-ink hover:bg-surface-2">
            <LogOut className="size-4" /> تسجيل الخروج
          </button>
        </div>
      )}
    </div>
  );
}

/** The real page for a signed-in account of this role; the demo page for everyone else (and when accounts are off). */
export function RoleGate({ role, children, demo }: { role: Role; children: React.ReactNode; demo: React.ReactNode }) {
  const { ready, profile } = useAuth();
  if (!cloudEnabled) return <>{demo}</>;
  if (!ready) return <p className="py-10 text-center text-[14px] text-muted">جارٍ التحميل…</p>;
  return <>{profile?.role === role ? children : demo}</>;
}
