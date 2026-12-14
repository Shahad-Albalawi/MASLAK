"use client";
// Real projects posted by companies, at the top of the market. Anyone can look; applying needs a student account.
import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Clock, User, Users } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { useAuth } from "@/components/account";
import { cloudEnabled, supabase } from "@/lib/cloud/supabase";
import { STATUS_AR, sharedSkills, type Application, type Project } from "@/lib/market";
import { sar } from "@/lib/utils";

export default function LiveMarket() {
  const { ready, session } = useAuth();
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [mine, setMine] = useState<Record<string, Application["status"]>>({});
  const [skills, setSkills] = useState<string[]>([]);

  useEffect(() => {
    const sb = supabase();
    if (!sb || !ready) return;
    let alive = true;
    (async () => {
      const { data } = await sb.from("projects").select("*").eq("status", "open").order("created_at", { ascending: false }).limit(60);
      if (!alive) return;
      setProjects((data ?? []) as Project[]);
      if (session) {
        const [a, c] = await Promise.all([
          sb.from("applications").select("project_id,status").eq("student_id", session.user.id),
          sb.from("match_cards").select("subjects").eq("user_id", session.user.id).maybeSingle(),
        ]);
        if (!alive) return;
        setMine(Object.fromEntries((a.data ?? []).map((x) => [x.project_id, x.status])));
        setSkills((c.data?.subjects as string[] | undefined) ?? []);
      }
    })();
    return () => { alive = false; };
  }, [ready, session]);

  if (!cloudEnabled || !projects || projects.length === 0) return null;
  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center gap-2">
        <h2 className="text-[17px] font-bold text-ink">مشاريع منشورة الآن</h2>
        <Badge tone="evidence"><span className="num">{projects.length}</span> مفتوح</Badge>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((p) => {
          const shared = sharedSkills(p.skills, skills);
          const status = mine[p.id];
          return (
            <Link key={p.id} href={`/student/market/live/${p.id}`} className="group">
              <Card className="flex h-full flex-col p-5 transition group-hover:-translate-y-0.5 group-hover:border-primary/40 group-hover:shadow-float">
                <div className="flex items-start gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-ink"><Building2 className="size-5" /></span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12px] text-muted">{p.company_name}</div>
                    <h3 className="font-bold leading-snug text-ink">{p.title}</h3>
                  </div>
                  {status && <Badge tone={status === "accepted" ? "evidence" : status === "declined" ? "neutral" : "info"}>{STATUS_AR[status]}</Badge>}
                </div>
                <p className="mt-3 line-clamp-2 text-[13px] leading-6 text-muted">{p.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {p.skills.map((s) => <Badge key={s} tone={shared.includes(s) ? "evidence" : "neutral"}>{s}</Badge>)}
                </div>
                <div className="mt-auto flex items-center justify-between pt-4 text-[13px]">
                  <span className="num text-[16px] font-bold text-earn">{sar(p.budget)}</span>
                  <span className="flex items-center gap-3 text-muted">
                    <span className="flex items-center gap-1">{p.mode === "فريق" ? <Users className="size-3.5" /> : <User className="size-3.5" />}{p.mode}</span>
                    <span className="flex items-center gap-1"><Clock className="size-3.5" /><span className="num">{p.weeks}</span> أسابيع</span>
                    <Badge>{p.level}</Badge>
                  </span>
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
