import { PlayCircle, FileText, BookOpenText, Plus, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { Card, CardHeader, Badge, Button, PageHeader, Avatar } from "@/components/ui";
import { MODULES, STUDENTS, SKILLS } from "@/lib/data";
import { TRACKS, POPULATION } from "@/lib/synthetic";
import { pc } from "@/lib/utils";

const KIND_ICON = { "فيديو": PlayCircle, "مقال": FileText, "مادة مفتوحة": BookOpenText };

const PENDING = [
  { t: "تحليل حركة المخزون", co: "نخلة للتجزئة", issue: "لا توجد شروط قبول قابلة للقياس", tone: "warn" as const },
  { t: "نظام حجوزات متكامل", co: "رحلات الشمال", issue: "الشركة بانتظار التحقق من السجل التجاري", tone: "warn" as const },
  { t: "هوية بصرية لمطعم", co: "مطاعم الديرة", issue: "خارج المسارات الحالية — يُقترح الرفض", tone: "risk" as const },
];

const MENTORS = [
  { n: "م. خالد الدوسري", r: "مرشد · تحليل البيانات", load: "3 مشاريع · 11 مراجعة", c: "#334155" },
  { n: "ريم السبيعي", r: "مرشدة · تحليل البيانات", load: "2 مشاريع · 7 مراجعات", c: "#be185d" },
];

export default function ContentPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="المسارات والمستخدمون" subtitle="إدارة المسارات ومصادر التعلّم، مراجعة المشاريع قبل النشر، والمستخدمون." actions={<Button><Plus className="size-4" /> مسار جديد</Button>} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {TRACKS.map((t) => (
          <Card key={t.id} className="p-5">
            <div className="font-semibold text-ink">{t.name}</div>
            <div className="mt-2 flex flex-wrap gap-1">{t.skills.map((s) => <Badge key={s}>{SKILLS[s].name}</Badge>)}</div>
            <div className="mt-4 flex items-center justify-between text-[12px] text-muted">
              <span><span className="num font-semibold text-ink">{POPULATION.filter((p) => p.track === t.id).length}</span> طالبًا</span>
              <span>{t.id === "py" ? <><span className="num">{MODULES.length}</span> وحدات</> : "5 وحدات"}</span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader title="مصادر مسار «تحليل البيانات باستخدام Python»" subtitle="مصادر مجانية مختارة — تُراجع كل 6 أشهر" action={<Button size="sm" variant="secondary"><Plus className="size-3.5" /> مصدر</Button>} />
          <div className="divide-y divide-line px-5 pb-2">
            {MODULES.flatMap((m) => m.resources.map((r) => ({ m, r }))).map(({ m, r }) => {
              const I = KIND_ICON[r.kind];
              return (
                <div key={r.title} className="flex items-center gap-3 py-3">
                  <I className="size-5 shrink-0 text-primary" />
                  <div className="min-w-0 flex-1">
                    <div className="ltr truncate text-[14px] font-medium text-ink">{r.title}</div>
                    <div className="text-[12px] text-muted">{m.title} · {r.source}</div>
                  </div>
                  <Badge tone="evidence"><CheckCircle2 className="size-3" /> رابط يعمل</Badge>
                </div>
              );
            })}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="مشاريع بانتظار المراجعة" subtitle="لا يُنشر مشروع بلا شروط قبول واضحة" />
            <div className="space-y-2 p-5">
              {PENDING.map((p) => (
                <div key={p.t} className="rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div><div className="text-[14px] font-medium text-ink">{p.t}</div><div className="text-[12px] text-muted">{p.co}</div></div>
                    <Badge tone={p.tone}><AlertTriangle className="size-3" /> مراجعة</Badge>
                  </div>
                  <p className="mt-2 text-[12px] text-muted">{p.issue}</p>
                  <div className="mt-2 flex gap-2"><Button size="sm" variant="secondary">إعادة للشركة</Button><Button size="sm" variant="ghost">فتح</Button></div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <CardHeader title="المرشدون" />
            <div className="space-y-3 p-5">
              {MENTORS.map((m) => (
                <div key={m.n} className="flex items-center gap-3">
                  <Avatar initials={m.n.replace("م. ", "")[0]} color={m.c} />
                  <div className="flex-1"><div className="text-[14px] font-medium text-ink">{m.n}</div><div className="text-[12px] text-muted">{m.r}</div></div>
                  <span className="flex items-center gap-1 text-[12px] text-muted"><Clock className="size-3.5" />{m.load}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader title="الطلاب" subtitle="الطلاب الظاهرون في النماذج التجريبية" />
        <div className="overflow-x-auto px-5 pb-3">
          <table className="w-full text-[13px]">
            <thead><tr className="border-b border-line text-right text-[12px] text-faint">{["الطالب", "المسار", "المشاريع", "التسليم في الموعد", "التقييم", "الحالة"].map((h) => <th key={h} className="py-2 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {STUDENTS.map((s) => (
                <tr key={s.id} className="border-b border-line/60">
                  <td className="py-2.5"><span className="flex items-center gap-2"><Avatar initials={s.initials} color={s.color} size={28} /><span className="font-medium text-ink">{s.name}</span></span></td>
                  <td className="text-muted">{s.track}</td>
                  <td className="num">{s.projects}</td>
                  <td className="num">{pc(s.onTime)}</td>
                  <td className="num">{s.rating.toFixed(1)}</td>
                  <td><Badge tone={s.onTime < 80 ? "warn" : "evidence"}>{s.onTime < 80 ? "متابعة" : "نشط"}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
