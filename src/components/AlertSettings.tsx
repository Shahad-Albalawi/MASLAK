"use client";
// Alert sounds chosen by the student. Files stay in this browser only.
import { useEffect, useRef, useState } from "react";
import { Bell, Play, Trash2, Upload } from "lucide-react";
import { Button, Card, CardHeader } from "@/components/ui";
import {
  addSound, listSounds, playSound, removeSound, saveSettings, stopSound,
  MAX_SOUNDS, type AlertSettings as Settings, type AlertSound,
} from "@/lib/alertSounds";

export default function AlertSettings({ settings, sounds, onSounds, disabled }: {
  settings: Settings;
  sounds: AlertSound[];
  onSounds: (s: AlertSound[]) => void;
  disabled?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { listSounds().then(onSounds); }, [onSounds]);

  function update(patch: Partial<Settings>) {
    saveSettings({ ...settings, ...patch });
  }

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setError(null);
    let count = sounds.length;
    for (const f of Array.from(files)) {
      const err = await addSound(f, count);
      if (err) { setError(err); break; }
      count += 1;
    }
    onSounds(await listSounds());
    if (fileRef.current) fileRef.current.value = "";
  }

  async function onRemove(id: string) {
    stopSound();
    await removeSound(id);
    onSounds(await listSounds());
  }

  return (
    <Card>
      <CardHeader
        icon={<Bell className="size-[18px]" />}
        title="تنبيه عدم التركيز"
        subtitle="يشتغل صوت تختاره إذا ما كنت مركّزًا (جوال، تعب، أو بعيد عن الشاشة) لمدة تحددها. الأصوات تبقى في متصفحك فقط."
      />
      <div className="grid gap-4 px-5 pb-5 pt-4">
        <label className="flex items-center gap-3 text-[14px] text-ink">
          <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={settings.enabled}
            disabled={disabled} onChange={(e) => update({ enabled: e.target.checked })} />
          تفعيل التنبيه
        </label>

        <div className="flex flex-wrap items-center gap-2 text-[14px] text-ink">
          <span>شغّل التنبيه بعد</span>
          <input type="number" min={1} max={settings.delayUnit === "min" ? 120 : 3600} aria-label="مدة الانتظار"
            className="num h-9 w-20 rounded-lg border border-line bg-surface px-2 text-center"
            value={settings.delayValue} disabled={disabled}
            onChange={(e) => update({ delayValue: Math.max(1, Math.round(Number(e.target.value) || 1)) })} />
          <select aria-label="الوحدة" className="h-9 rounded-lg border border-line bg-surface px-2"
            value={settings.delayUnit} disabled={disabled}
            onChange={(e) => update({ delayUnit: e.target.value as Settings["delayUnit"] })}>
            <option value="sec">ثانية</option>
            <option value="min">دقيقة</option>
          </select>
          <span>من عدم التركيز</span>
        </div>

        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] text-muted">أصواتك (<span className="num">{sounds.length}</span>/<span className="num">{MAX_SOUNDS}</span>)</span>
            <div className="flex items-center gap-2">
              <select aria-label="ترتيب التشغيل" className="h-8 rounded-lg border border-line bg-surface px-2 text-[13px]"
                value={settings.order} disabled={disabled}
                onChange={(e) => update({ order: e.target.value as Settings["order"] })}>
                <option value="random">عشوائي</option>
                <option value="sequence">بالترتيب</option>
              </select>
              <Button size="sm" variant="secondary" disabled={disabled || sounds.length >= MAX_SOUNDS}
                onClick={() => fileRef.current?.click()}>
                <Upload className="size-4" /> أضف أصوات
              </Button>
              <input ref={fileRef} type="file" accept="audio/*" multiple className="hidden"
                aria-label="ملفات الأصوات" onChange={(e) => onFiles(e.target.files)} />
            </div>
          </div>
          {sounds.length === 0
            ? <p className="rounded-xl bg-surface-2 px-3 py-2 text-[13px] text-muted">لا توجد أصوات بعد. سنستخدم صافرة قصيرة حتى تضيف أصواتك.</p>
            : (
              <ul className="divide-y divide-line rounded-xl border border-line">
                {sounds.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-2 px-3 py-2 text-[14px] text-ink">
                    <span className="truncate">{s.name}</span>
                    <span className="flex shrink-0 items-center gap-1">
                      <Button size="sm" variant="ghost" aria-label={`تشغيل ${s.name}`} onClick={() => playSound(s)}>
                        <Play className="size-4" />
                      </Button>
                      <Button size="sm" variant="ghost" aria-label={`حذف ${s.name}`} disabled={disabled} onClick={() => onRemove(s.id)}>
                        <Trash2 className="size-4" />
                      </Button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          {error && <p role="alert" className="mt-2 text-[13px] text-risk">{error}</p>}
        </div>
      </div>
    </Card>
  );
}
