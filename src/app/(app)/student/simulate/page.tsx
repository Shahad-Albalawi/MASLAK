import { PageHeader } from "@/components/ui";
import { levels } from "@/lib/sara";
import { Simulator } from "./simulator";

export default function SimulatePage() {
  return (
    <div>
      <PageHeader
        title="محاكاة: ماذا لو؟"
        subtitle="غيّري مستوى أي مهارة وشاهدي أثره على جاهزيتك والأدوار المتاحة لكِ. المحاكاة تستخدم نفس معادلة المطابقة الحقيقية، ولا تغيّر ملفك."
      />
      <Simulator base={levels} />
    </div>
  );
}
