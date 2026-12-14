import { Bot, ShieldAlert, Ban, Layers } from "lucide-react";
import { PageHeader, Stat } from "@/components/ui";
import { Logs } from "./logs";
import { AI_LOGS, POPULATION } from "@/lib/synthetic";
import { pc } from "@/lib/utils";

export default function AiLogsPage() {
  const avgL3 = Math.round((POPULATION.reduce((a, p) => a + p.aiLevel3Share, 0) / POPULATION.length) * 100);
  return (
    <div>
      <PageHeader title="سجلات استخدام المساعد" subtitle="كل تفاعل مع المساعد في التقييمات الآمنة مسجَّل. التنبيهات الآلية تُعرض هنا لمراجعة بشرية قبل اعتماد الدليل." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="تفاعلات هذا الأسبوع" value="1,284" icon={<Bot className="size-4" />} sub="في 312 جلسة تقييم" />
        <Stat label="طلبات حل كامل مرفوضة" value="47" icon={<Ban className="size-4" />} sub="تحوّل ⁦81%⁩ منها إلى طلب تلميح" />
        <Stat label="مهام بتلميح مستوى 3" value={`${pc(avgL3)}`} icon={<Layers className="size-4" />} sub="من المهام المنجزة بمساعدة" />
        <Stat label="تنبيهات مفتوحة" value={AI_LOGS.filter((l) => l.flag !== "none" && l.status === "مفتوح").length} icon={<ShieldAlert className="size-4" />} sub="لصق كبير · تلميحات متتالية · مغادرة النافذة" />
      </div>
      <Logs />
    </div>
  );
}
