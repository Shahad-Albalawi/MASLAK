import { PageHeader } from "@/components/ui";
import { RoleGate } from "@/components/account";
import PostProjectForm from "@/components/market/PostProjectForm";
import { PostFlow } from "./post-flow";

export const metadata = { title: "انشر مشروعًا — مسلك" };

export default function PostProjectPage() {
  return (
    <RoleGate role="company"
      demo={<div><PageHeader title="انشر مشروعًا" subtitle="صِفوا ما تحتاجونه، ويقترح التحليل الأدوار والمهارات والمخاطر وشروط القبول. أنتم من يعتمد النسخة النهائية." /><PostFlow /></div>}>
      <PageHeader title="انشر مشروعًا" subtitle="اكتبوا ما تحتاجونه بوضوح. يظهر المشروع للطلاب فور نشره، وتختارون من المتقدمين." />
      <PostProjectForm />
    </RoleGate>
  );
}
