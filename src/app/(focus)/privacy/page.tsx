import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata = { title: "الخصوصية — مسلك", description: "ما نجمعه في مسلك، وما لا نجمعه أبدًا، وكيف تحذف بياناتك." };

const SECTIONS: { t: string; items: string[] }[] = [
  {
    t: "ما نحفظه في حسابك",
    items: [
      "الاسم والبريد الإلكتروني ونوع الحساب (طالب أو شركة)، والجامعة أو اسم الشركة إن كتبتها.",
      "تقدّمك في الدروس ونتائج الكويزات والاختبارات العملية.",
      "ملخص أرقام جلسات غرفة الدراسة: المدة، وقت التركيز التقديري، وعدد مرات الجوال أو النعاس. أرقام فقط.",
      "رحلاتك في «ذاكر حول العالم»، وبطاقة التوفيق الأكاديمي إن عبّأتها، وطلباتك على المشاريع.",
    ],
  },
  {
    t: "ما لا نجمعه أبدًا",
    items: [
      "لا فيديو ولا صور من الكاميرا: كل التحليل يتم داخل متصفحك، والكاميرا تُطفأ عند إنهاء الجلسة.",
      "لا موقعك الدقيق: في «ذاكر مع أحد» تظهر دولتك فقط، وفقط إن اخترت ذلك.",
      "لا نبيع بياناتك ولا نشاركها لأغراض إعلانية.",
    ],
  },
  {
    t: "من يرى ماذا",
    items: [
      "بياناتك الشخصية وتقدّمك وجلساتك: أنت فقط.",
      "بطاقة التوفيق الأكاديمي: الطلاب المسجّلون، وتقدر تخفيها في أي وقت. لا يظهر بريدك ولا رقمك.",
      "طلبك على مشروع (رسالتك وروابطك وطريقة التواصل): الشركة صاحبة المشروع فقط.",
      "نتائج غرفة الدراسة لا تدخل في مؤشر الجاهزية، ولا تراها الشركات أو الجامعة.",
    ],
  },
  {
    t: "أين تُحفظ",
    items: [
      "في قاعدة بيانات Supabase، وكل جدول عليه قواعد وصول تمنع أي حساب من قراءة بيانات غيره.",
      "غرفة «ذاكر مع أحد» تتصل مباشرة بين جهازي الطالبين (P2P)، وخادم وسيط عام يعرّف الجهازين على بعض فقط.",
    ],
  },
  {
    t: "حذف بياناتك",
    items: [
      "تسجيل الخروج يحذف بياناتك من الجهاز، وتبقى في حسابك.",
      "لحذف الحساب نهائيًا مع كل بياناته، راسل فريق مسلك من البريد المسجّل في حسابك.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh bg-bg">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4">
          <Logo />
          <Link href="/" className="text-[13px] text-muted hover:text-ink">الصفحة الرئيسية</Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-display text-[30px] font-bold text-ink">الخصوصية في مسلك</h1>
        <p className="mt-2 text-[15px] leading-7 text-muted">باختصار: نحفظ ما تحتاجه المنصة لتعمل، ولا نرفع صور الكاميرا أبدًا، وكل شخص يرى بياناته فقط.</p>
        <div className="mt-8 grid gap-6">
          {SECTIONS.map((s) => (
            <section key={s.t} className="rounded-card border border-line bg-surface p-5 shadow-soft">
              <h2 className="text-[17px] font-semibold text-ink">{s.t}</h2>
              <ul className="mt-3 list-disc space-y-2 ps-5 text-[15px] leading-7 text-ink/85">
                {s.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </section>
          ))}
        </div>
        <p className="mt-8 text-[13px] text-faint">آخر تحديث: 30 نوفمبر 2026 · مشروع تخرج، المجموعة 19.</p>
      </main>
    </div>
  );
}
