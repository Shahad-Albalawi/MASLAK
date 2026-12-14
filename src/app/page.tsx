import Link from "next/link";
import { ArrowLeft, Building2, GraduationCap, UserRound, BookOpenCheck, Earth, Briefcase, Check } from "lucide-react";
import { Logo } from "@/components/logo";
import { PLANS } from "@/lib/pricing";
import { sar } from "@/lib/utils";

// The home page answers a new visitor's four questions, in order:
// what is it, how does it work, is it for me, what does it cost.

const STEPS = [
  { icon: BookOpenCheck, t: "تعلّم وأثبت", d: "مسار مهني بدروس قصيرة وتحديات، وكل ما تنجزه يصير دليلًا في ملفك." },
  { icon: Earth, t: "ذاكر وسافر", d: "غرفة دراسة تقيس تركيزك، وكل ساعة تركيز تأخذك إلى مدينة جديدة على الخريطة." },
  { icon: Briefcase, t: "اعمل واكسب", d: "حين يكتمل ملفك، نطابقك مع مشاريع شركات مدفوعة قبل التخرّج." },
];

const ACCOUNTS = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

const AUDIENCES = [
  { icon: UserRound, t: "للطلاب", d: "ابدأ مجانًا وابنِ ملفًا تراه الشركات.", href: "/onboarding", cta: "ابدأ كطالب" },
  { icon: Building2, t: "للشركات", d: "انشر مشروعك واستلم فريقًا مهاراته مثبتة.", href: ACCOUNTS ? "/login?mode=up&role=company" : "/company/post", cta: "انشر مشروعًا" },
  { icon: GraduationCap, t: "للجامعات", d: "اعرف جاهزية طلابك قبل التخرّج.", href: "/admin", cta: "تعرّف على المنصة" },
];

export default function Landing() {
  return (
    <div data-theme="dark" className="min-h-dvh bg-bg text-ink">
      {/* nav: only the four sections and one clear action */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-bg/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 md:px-8">
          <Logo light />
          <nav className="hidden items-center gap-6 text-[14px] text-muted md:flex" aria-label="أقسام الصفحة">
            <a href="#how" className="hover:text-ink">كيف يعمل</a>
            <a href="#who" className="hover:text-ink">لمن مسلك</a>
            <a href="#pricing" className="hover:text-ink">الأسعار</a>
          </nav>
          <div className="mr-auto flex items-center gap-2">
            <Link href={ACCOUNTS ? "/login" : "/student"} className="hidden rounded-xl px-4 py-2 text-[14px] text-muted hover:text-ink sm:block">تسجيل الدخول</Link>
            <Link href="/onboarding" className="rounded-xl bg-lamp px-4 py-2 text-[14px] font-semibold text-[#0a0e23] hover:brightness-110">ابدأ مجانًا</Link>
          </div>
        </div>
      </header>

      {/* 1. what is it */}
      <section className="relative overflow-hidden">
        <div className="atlas-contours pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_70%_at_50%_40%,#000,transparent)]" />
        <div className="pointer-events-none absolute -top-56 left-1/2 size-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_181_71/0.16),transparent)]" />
        <div className="relative mx-auto max-w-3xl px-4 pb-20 pt-20 text-center md:pt-28">
          <h1 className="rise font-display text-[38px] font-bold leading-[1.25] md:text-[60px]">
            طريقك من التعلّم <span className="text-lamp">إلى أول مشروع</span>
          </h1>
          <p className="rise mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-muted" style={{ animationDelay: "0.1s" }}>
            تعلّم مهارة، وأثبتها بالأدلة، ثم اكسب منها في مشروع حقيقي. كل ذلك في مكان واحد.
          </p>
          <div className="rise mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: "0.2s" }}>
            <Link href="/onboarding" className="inline-flex h-12 items-center gap-2 rounded-xl bg-lamp px-7 text-[15px] font-semibold text-[#0a0e23] shadow-[0_12px_40px_-12px_var(--lamp)] transition hover:brightness-110">
              ابدأ كطالب <ArrowLeft className="size-4" />
            </Link>
            <Link href="/company/post" className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 px-7 text-[15px] font-semibold text-ink hover:bg-white/5">
              <Building2 className="size-4" /> أنا شركة
            </Link>
          </div>
          <p className="rise mt-4 text-[13px] text-faint" style={{ animationDelay: "0.3s" }}>مجاني للبدء · بدون بطاقة</p>
        </div>
      </section>

      {/* 2. how it works: three stops on one route */}
      <section id="how" className="scroll-mt-16 border-t border-white/5 py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="text-center font-display text-[28px] font-bold md:text-[34px]">كيف يعمل؟</h2>
          <div className="relative mt-12">
            {/* the route that joins the three stops (desktop) */}
            <svg viewBox="0 0 1000 40" preserveAspectRatio="none" className="absolute inset-x-[16%] top-7 hidden h-10 w-[68%] md:block" aria-hidden="true">
              <path d="M1000 20 C 750 -10, 600 50, 500 20 S 250 -10, 0 20" fill="none" stroke="#FFB547" strokeOpacity="0.55" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
            </svg>
            <ol className="relative grid gap-10 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.t} className="rise text-center" style={{ animationDelay: `${0.1 + i * 0.12}s` }}>
                  <div className="mx-auto grid size-16 place-items-center rounded-2xl border border-lamp/40 bg-[var(--night-2)] text-lamp shadow-[0_0_0_6px_rgb(255_181_71/0.06)]">
                    <s.icon className="size-7" strokeWidth={1.6} />
                  </div>
                  <div className="num mt-4 text-[13px] font-semibold text-lamp">{i + 1}</div>
                  <h3 className="mt-1 font-display text-[20px] font-bold">{s.t}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-[15px] leading-relaxed text-muted">{s.d}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 3. who it is for */}
      <section id="who" className="scroll-mt-16 border-t border-white/5 py-20">
        <div className="mx-auto max-w-6xl px-4 md:px-8">
          <h2 className="text-center font-display text-[28px] font-bold md:text-[34px]">لمن مسلك؟</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {AUDIENCES.map((a) => (
              <Link key={a.t} href={a.href}
                className="group flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-0.5 hover:border-lamp/40 hover:bg-white/[0.05]">
                <a.icon className="size-7 text-lamp" strokeWidth={1.6} />
                <h3 className="mt-4 font-display text-[20px] font-bold">{a.t}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{a.d}</p>
                <span className="mt-5 flex items-center gap-1.5 text-[14px] font-semibold text-lamp">
                  {a.cta} <ArrowLeft className="size-4 transition group-hover:-translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. what it costs */}
      <section id="pricing" className="scroll-mt-16 border-t border-white/5 py-20">
        <div className="mx-auto max-w-4xl px-4 md:px-8">
          <h2 className="text-center font-display text-[28px] font-bold md:text-[34px]">الأسعار</h2>
          <p className="mt-2 text-center text-[15px] text-muted">ابدأ مجانًا. ادفع فقط حين تريد كل الدروس.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="text-[15px] font-semibold">مجاني</div>
              <div className="num mt-2 font-display text-[30px] font-bold">0</div>
              <ul className="mt-4 space-y-2 text-[14px] text-muted">
                {["الدرس الأول من كل كورس", "ملف المهارات", "سوق المشاريع"].map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-lamp" />{f}</li>)}
              </ul>
            </div>
            {PLANS.map((p) => (
              <div key={p.id} className={p.highlight ? "rounded-2xl border border-lamp/50 bg-lamp/[0.06] p-6" : "rounded-2xl border border-white/10 bg-white/[0.03] p-6"}>
                <div className="text-[15px] font-semibold">{p.name}</div>
                <div className="mt-2 flex items-baseline gap-1.5"><span className="num font-display text-[30px] font-bold">{sar(p.price)}</span><span className="text-[13px] text-muted">{p.period}</span></div>
                <ul className="mt-4 space-y-2 text-[14px] text-muted">
                  {p.features.slice(0, 3).map((f) => <li key={f} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-lamp" />{f}</li>)}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-5 text-center text-[13px] text-faint">في المشاريع المدفوعة تأخذ المنصة ⁦15%⁩ من الدفعة مقابل المطابقة والمراجعة وحماية الدفع.</p>

          <div className="atlas-night relative mt-16 overflow-hidden rounded-3xl border border-white/10 p-8 text-center md:p-12">
            <div className="atlas-contours pointer-events-none absolute inset-0" />
            <h2 className="relative font-display text-[26px] font-bold md:text-[32px]">جاهز تبدأ طريقك؟</h2>
            <Link href="/onboarding" className="relative mt-6 inline-flex h-12 items-center gap-2 rounded-xl bg-lamp px-7 text-[15px] font-semibold text-[#0a0e23] hover:brightness-110">
              ابدأ مجانًا <ArrowLeft className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-[13px] text-faint md:px-8">
          <Logo light />
          <span className="flex items-center gap-4"><Link href="/privacy" className="hover:text-white">الخصوصية</Link><span className="num">© 2026 مسلك</span></span>
        </div>
      </footer>
    </div>
  );
}
