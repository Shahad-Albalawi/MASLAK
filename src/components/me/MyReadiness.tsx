"use client";
// Readiness for a signed-in student: a plain count of finished steps per skill. With no evidence there is no score.
import Link from "next/link";
import { Info } from "lucide-react";
import { Badge, Button, Card, CardHeader, PageHeader, Progress, Ring } from "@/components/ui";
import { pc } from "@/lib/utils";
import { useMine } from "./useMine";

export default function MyReadiness() {
  const me = useMine();
  const share = Math.round(me.track.share * 100);
  return (
    <div className="space-y-6">
      <PageHeader title="مؤشر الجاهزية" subtitle="يُحسب فقط مما أنجزته فعلًا في مسلك: الدروس التي اجتزت كويزها، والاختبارات العملية." />
      <div className="grid gap-6 grid-cols-[minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="flex flex-col items-center p-6 text-center">
          <Ring value={share} size={128} stroke={10} />
          <div className="mt-4 text-[15px] font-semibold text-ink">جاهزيتك لمسار «تحليل البيانات»</div>
          <p className="mt-1 text-[13px] text-muted">أنهيت <span className="num">{me.track.done}</span> من <span className="num">{me.track.total}</span> خطوة</p>
          {me.track.done === 0 && <Button href="/student/learn" className="mt-4">ابدأ أول درس</Button>}
        </Card>
        <Card>
          <CardHeader title="حسب المهارة" subtitle="خطوات كل مهارة: دروسها + اختبارها العملي" />
          <div className="space-y-4 p-5">
            {me.skills.map((k) => (
              <Link key={k.skill} href={`/student/profile#${k.skill}`} className="block">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                  <span className="font-medium text-ink">{k.name}</span>
                  <span className="text-muted">
                    <span className="num font-semibold text-ink">{k.done}</span>/<span className="num">{k.steps}</span>
                    {" · "}{k.evidence ? <>متوسط الاختبارات <span className="num">{pc(Math.round((k.avg ?? 0) * 100))}</span></> : <Badge>لا دليل بعد</Badge>}
                  </span>
                </div>
                <Progress value={k.share * 100} tone={k.share >= 1 ? "evidence" : "primary"} />
              </Link>
            ))}
          </div>
        </Card>
      </div>
      <p className="flex items-start gap-2 text-[13px] text-muted">
        <Info className="mt-0.5 size-4 shrink-0" />
        الخطوة = درس شاهدته واجتزت كويزه بـ <span className="num">{pc(70)}</span> أو أكثر، أو اختبار عملي اجتزته. لا نقدّر مستوى لمهارة ليس لها دليل، ولا تدخل جلسات غرفة الدراسة في هذا المؤشر.
      </p>
    </div>
  );
}
