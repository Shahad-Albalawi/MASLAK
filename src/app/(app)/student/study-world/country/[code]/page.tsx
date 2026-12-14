import { PageHeader } from "@/components/ui";
import CountryWorldView from "@/components/world/CountryWorld";

export const metadata = { title: "استكشف الدولة — مسلك" };

export default async function CountryPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="ذاكر حول العالم" title="عالم الوجهة" subtitle="كل نصف ساعة مذاكرة وأنت هنا تكشف مكانًا جديدًا وتذكارًا." />
      <CountryWorldView code={code} />
    </div>
  );
}
