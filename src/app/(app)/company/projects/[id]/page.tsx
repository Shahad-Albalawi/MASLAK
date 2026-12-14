import { Suspense } from "react";
import { Card } from "@/components/ui";
import { RoleGate } from "@/components/account";
import ProjectApplicants from "@/components/market/ProjectApplicants";

export const metadata = { title: "المتقدمون — مسلك" };

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RoleGate role="company" demo={<Card className="p-6 text-[14px] text-muted">هذه الصفحة لحسابات الشركات. سجّل الدخول بحساب شركتك.</Card>}>
      <Suspense><ProjectApplicants id={id} /></Suspense>
    </RoleGate>
  );
}
