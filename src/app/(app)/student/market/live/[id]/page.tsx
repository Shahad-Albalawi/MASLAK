import LiveProject from "@/components/market/LiveProject";

export const metadata = { title: "مشروع — مسلك" };

export default async function LiveProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <LiveProject id={id} />;
}
