"use client";
// Everything a signed-in student has on the site, read once per page: her learning (this device, synced to
// the account), her study-room sessions, and from the database her project applications and study partners.
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useAuth } from "@/components/account";
import { supabase } from "@/lib/cloud/supabase";
import { COURSES } from "@/lib/courses";
import { useProgress } from "@/lib/progress";
import { getServerSessions, getSessions, subscribeSessions } from "@/lib/sessionHistory";
import { courseStats, evidence, skillSummary, trackProgress } from "@/lib/myLearning";
import type { Application, Project } from "@/lib/market";

export type MyApplication = Application & { projects: Pick<Project, "title" | "company_name" | "budget" | "weeks" | "mode" | "status"> | null };

export function useMine() {
  const { session, profile } = useAuth();
  const { progress } = useProgress();
  const sessions = useSyncExternalStore(subscribeSessions, getSessions, getServerSessions);
  const [apps, setApps] = useState<MyApplication[] | null>(null);
  const [partners, setPartners] = useState<number | null>(null);

  useEffect(() => {
    const sb = supabase();
    if (!sb || !session) return;
    let alive = true;
    (async () => {
      const [a, m] = await Promise.all([
        sb.from("applications").select("*, projects(title,company_name,budget,weeks,mode,status)").eq("student_id", session.user.id).order("created_at", { ascending: false }),
        sb.from("match_requests").select("id", { count: "exact", head: true }).eq("status", "accepted"),
      ]);
      if (!alive) return;
      setApps((a.data ?? []) as MyApplication[]);
      setPartners(m.count ?? 0);
    })();
    return () => { alive = false; };
  }, [session]);

  const stats = useMemo(() => courseStats(progress, COURSES), [progress]);
  const ev = useMemo(() => evidence(progress, COURSES), [progress]);
  return {
    name: profile?.name || session?.user.email?.split("@")[0] || "",
    org: profile?.org ?? "",
    stats, track: trackProgress(stats), evidence: ev, skills: skillSummary(stats, ev),
    sessions, apps, partners,
  };
}
