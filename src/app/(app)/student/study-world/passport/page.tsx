import { PageHeader } from "@/components/ui";
import Passport from "@/components/world/Passport";

export const metadata = { title: "جواز المذاكرة — مسلك" };

export default function PassportPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="ذاكر حول العالم" title="جواز المذاكرة" subtitle="سجل رحلاتك: بطاقات الصعود، وأختام الوصول، وما جمعته في كل دولة." />
      <Passport />
    </div>
  );
}
