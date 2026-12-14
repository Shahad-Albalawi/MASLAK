"use client";
// The signed-in student's skills profile: every quiz and practical test she took, grouped by skill.
import { CheckCircle2, CircleDashed, FileText } from "lucide-react";
import { Badge, Button, Card, CardHeader, PageHeader } from "@/components/ui";
import { formatDate, pc } from "@/lib/utils";
import { useMine } from "./useMine";

export default function MySkills() {
  const me = useMine();
  return (
    <div className="space-y-6">
      <PageHeader title="ملف المهارات" subtitle="كل نسبة هنا مبنية على اختبار أديته بنفسك، ويمكنك أن ترى تاريخه ونتيجته." />
      {me.evidence.length === 0 ? (
        <Card className="p-8 text-center">
          <FileText className="mx-auto size-9 text-primary" />
          <p className="mt-3 text-[15px] text-ink">لا توجد أدلة في ملفك بعد.</p>
          <p className="mt-1 text-[14px] text-muted">كل كويز تجتازه وكل اختبار عملي يُضاف هنا تلقائيًا.</p>
          <Button href="/student/learn" className="mt-4">ابدأ أول درس</Button>
        </Card>
      ) : me.skills.filter((k) => k.evidence > 0).map((k) => (
        <Card key={k.skill} id={k.skill} className="scroll-mt-24">
          <CardHeader title={k.name} subtitle={<><span className="num">{k.evidence}</span> أدلة · متوسط <span className="num">{pc(Math.round((k.avg ?? 0) * 100))}</span> · أنهيت <span className="num">{k.done}</span> من <span className="num">{k.steps}</span> خطوة</>} />
          <div className="divide-y divide-line px-5 pb-2">
            {me.evidence.filter((e) => e.skill === k.skill).map((e) => (
              <div key={e.kind + e.title + e.at} className="flex flex-wrap items-center gap-3 py-3 text-[14px]">
                {e.passed ? <CheckCircle2 className="size-4 text-evidence" /> : <CircleDashed className="size-4 text-faint" />}
                <div className="min-w-[10rem] flex-1">
                  <div className="text-ink">{e.title}</div>
                  <div className="text-[12px] text-muted">{e.kind === "practical" ? "اختبار عملي" : "كويز"} · {formatDate(e.at.slice(0, 10))}</div>
                </div>
                <Badge tone={e.passed ? "evidence" : "neutral"}><span className="num">{e.score}</span>/<span className="num">{e.total}</span></Badge>
              </div>
            ))}
          </div>
        </Card>
      ))}
      {me.evidence.length > 0 && me.skills.some((k) => k.evidence === 0) && (
        <p className="text-[13px] text-muted">بدون أدلة بعد: {me.skills.filter((k) => k.evidence === 0).map((k) => k.name).join("، ")}.</p>
      )}
    </div>
  );
}
