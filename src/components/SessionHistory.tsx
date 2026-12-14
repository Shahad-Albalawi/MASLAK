"use client";
// Past study sessions, from this browser only.
import { useSyncExternalStore } from "react";
import { History, Trash2 } from "lucide-react";
import { Button, Card, CardHeader, Stat } from "@/components/ui";
import { clearSessions, getServerSessions, getSessions, lastWeek, subscribeSessions } from "@/lib/sessionHistory";

function dur(sec: number) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
  return h ? `${h} س ${m} د` : `${m} د`;
}

const DATE = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function SessionHistory() {
  const list = useSyncExternalStore(subscribeSessions, getSessions, getServerSessions);
  const week = lastWeek(list);

  return (
    <Card>
      <CardHeader
        icon={<History className="size-[18px]" />}
        title="جلساتك السابقة"
        subtitle="محفوظة في متصفحك فقط: أرقام بدون فيديو أو صور."
      />
      <div className="grid gap-4 px-5 pb-5 pt-4">
        {list.length === 0 ? (
          <p className="rounded-xl bg-surface-2 px-3 py-2 text-[13px] text-muted">لا توجد جلسات بعد. ابدأ جلسة وستظهر هنا بعد إنهائها.</p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <Stat label="جلسات آخر 7 أيام" value={week.sessions} />
              <Stat label="وقت المذاكرة" value={dur(week.totalSeconds)} />
              <Stat label="نسبة التركيز التقديرية" value={week.focusShare === null ? "—" : `${Math.round(week.focusShare * 100)}%`} tone="evidence" />
            </div>
            <ul className="divide-y divide-line rounded-xl border border-line text-[13px]">
              {list.slice(0, 8).map((s) => {
                const share = s.cameraUsed && s.trackedSeconds ? Math.round((100 * s.focusSeconds) / s.trackedSeconds) : null;
                return (
                  <li key={s.startedAt} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-ink">
                    <span>{DATE.format(s.startedAt)}</span>
                    <span className="text-muted">
                      <span className="num">{dur(Math.round((s.endedAt - s.startedAt) / 1000))}</span>
                      {share !== null && <> · تركيز <span className="num">{share}%</span> · جوال <span className="num">{s.phoneCount}</span> · نعاس <span className="num">{s.drowsyCount}</span></>}
                      {!s.cameraUsed && " · بدون كاميرا"}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div>
              <Button size="sm" variant="ghost" onClick={() => { if (confirm("حذف كل الجلسات المحفوظة في هذا المتصفح؟")) clearSessions(); }}>
                <Trash2 className="size-4" /> حذف السجل
              </Button>
            </div>
          </>
        )}
      </div>
    </Card>
  );
}
