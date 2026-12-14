"use client";
// Finding places. Both services are free and need no key:
//  - search: Open-Meteo geocoding (GeoNames data, CC BY 4.0) — only the typed text is sent
//  - "my location": the browser asks the student first; the coordinates go only to BigDataCloud's
//    reverse geocoder to get a city name, and are rounded to ~1 km before that. They are never shown to others.
import type { Place } from "@/lib/studyTravel";

type OMResult = { name: string; latitude: number; longitude: number; country?: string; country_code?: string; admin1?: string; population?: number };

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<(Place & { region?: string })[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=8&language=ar&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`search ${res.status}`);
  const data = (await res.json()) as { results?: OMResult[] };
  return (data.results ?? []).map((r) => ({
    name: r.name, country: r.country ?? "", countryCode: r.country_code ?? "", region: r.admin1,
    lat: r.latitude, lon: r.longitude,
  }));
}

export function locate(): Promise<{ lat: number; lon: number }> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) return reject(new Error("unsupported"));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: +p.coords.latitude.toFixed(2), lon: +p.coords.longitude.toFixed(2) }),
      (e) => reject(e),
      { enableHighAccuracy: false, timeout: 10_000, maximumAge: 600_000 },
    );
  });
}

export async function placeAt(lat: number, lon: number): Promise<Place> {
  const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=ar`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`reverse ${res.status}`);
  const d = (await res.json()) as { city?: string; locality?: string; countryName?: string; countryCode?: string };
  return { name: d.city || d.locality || "موقعي", country: d.countryName ?? "", countryCode: d.countryCode ?? "", lat, lon };
}
