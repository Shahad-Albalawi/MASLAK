"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Search, LocateFixed, Loader2 } from "lucide-react";
import { searchPlaces, locate, placeAt } from "@/lib/placeSearch";
import type { Place } from "@/lib/studyTravel";
import { cn } from "@/lib/utils";

/** Search any city in the world; optionally "use my location" (asks the browser first). */
export default function PlaceSearch({ label, value, onPick, withLocate }: {
  label: string; value: Place | null; onPick: (p: Place) => void; withLocate?: boolean;
}) {
  const id = useId();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<(Place & { region?: string })[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef(0);

  useEffect(() => {
    if (q.trim().length < 2) return;
    const ac = new AbortController();
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      setBusy(true);
      try {
        const r = await searchPlaces(q, ac.signal);
        setItems(r);
        setMsg(r.length ? null : "لا نتائج. جرّب اسمًا آخر أو اكتبه بالإنجليزية.");
      } catch {
        if (!ac.signal.aborted) setMsg("تعذّر البحث الآن. تحقّق من الاتصال.");
      } finally {
        if (!ac.signal.aborted) setBusy(false);
      }
    }, 320);
    return () => { ac.abort(); window.clearTimeout(timer.current); };
  }, [q]);

  const pick = (p: Place) => { onPick(p); setQ(""); setItems([]); setMsg(null); };

  async function useMine() {
    setBusy(true); setMsg(null);
    try {
      const { lat, lon } = await locate();
      pick(await placeAt(lat, lon));
    } catch (e) {
      const denied = (e as GeolocationPositionError)?.code === 1;
      setMsg(denied ? "لم تسمح بالوصول إلى موقعك. ابحث عن مدينتك بدلًا من ذلك." : "تعذّر تحديد موقعك. ابحث عن مدينتك.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-[12px] font-medium text-[#A9AFD6]">{label}</label>
      {value && (
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2">
          <span className="text-[14px] font-semibold text-[#F2F3FA]">{value.name}<span className="ms-1.5 text-[12px] font-normal text-[#A9AFD6]">{value.country}</span></span>
        </div>
      )}
      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-[#8E93B5]" />
        <input
          id={id} value={q} onChange={(e) => { const v = e.target.value; setQ(v); if (v.trim().length < 2) { setItems([]); setMsg(null); } }}
          placeholder={value ? "غيّر المدينة…" : "ابحث عن مدينة…"} autoComplete="off"
          className="h-10 w-full rounded-xl border border-white/10 bg-[#0B1030]/60 ps-9 pe-9 text-[14px] text-[#F2F3FA] placeholder:text-[#7D83AB] focus:border-[#FFB547] focus:outline-none"
        />
        {busy && <Loader2 className="absolute end-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-[#FFB547]" />}
      </div>
      {withLocate && (
        <button type="button" onClick={useMine} className="flex items-center gap-1.5 text-[12px] font-medium text-[#FFB547] hover:underline">
          <LocateFixed className="size-3.5" /> استخدم موقعي الحالي
        </button>
      )}
      {msg && <p className="text-[12px] text-[#FFB547]" role="status">{msg}</p>}
      {items.length > 0 && (
        <ul className="max-h-56 overflow-y-auto rounded-xl border border-white/10 bg-[#0E1338]/95 p-1 shadow-lg" role="listbox" aria-label={label}>
          {items.map((p, i) => (
            <li key={`${p.lat},${p.lon},${i}`}>
              <button type="button" onClick={() => pick(p)}
                className={cn("flex w-full items-baseline justify-between gap-2 rounded-lg px-3 py-2 text-start hover:bg-white/10 focus:bg-white/10 focus:outline-none")}>
                <span className="text-[14px] text-[#F2F3FA]">{p.name}</span>
                <span className="truncate text-[12px] text-[#A9AFD6]">{[p.region, p.country].filter(Boolean).join("، ")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
