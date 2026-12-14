import { PageHeader } from "@/components/ui";
import StudyTogether from "@/components/world/StudyTogetherClient";

export const metadata = { title: "ذاكر مع أحد — مسلك" };

export default async function StudyTogetherPage({ searchParams }: { searchParams: Promise<{ room?: string }> }) {
  const { room } = await searchParams;
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader eyebrow="ذاكر حول العالم" title="ذاكر مع أحد" subtitle="غرفة لشخصين: مؤقت مشترك، وحالة كل واحد، ورسائل تشجيع قصيرة." />
      <StudyTogether initialCode={room} />
    </div>
  );
}
