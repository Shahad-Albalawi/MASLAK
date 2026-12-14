"use client";
// Accounts and cloud data (Supabase). Only the public URL and anon key are used in the browser;
// the database rules (supabase/schema.sql) decide what each signed-in person can read or write.
// Without the two env values the site keeps working as before, with data in this browser only.
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const cloudEnabled = Boolean(URL && KEY);

let client: SupabaseClient | null = null;
export function supabase(): SupabaseClient | null {
  if (!cloudEnabled || typeof window === "undefined") return null;
  client ??= createClient(URL!, KEY!, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  return client;
}

export type Role = "student" | "company" | "supervisor";
export type Profile = { id: string; name: string; role: Role; org: string };
export type Auth = { ready: boolean; session: Session | null; profile: Profile | null };

// one shared sign-in state for the whole page (read with useSyncExternalStore)
const SERVER: Auth = { ready: false, session: null, profile: null };
let state: Auth = { ready: !cloudEnabled, session: null, profile: null };
const listeners = new Set<() => void>();
let started = false;

function set(next: Partial<Auth>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

async function loadProfile(session: Session | null) {
  const sb = supabase();
  if (!sb || !session) return set({ ready: true, session, profile: null });
  const { data } = await sb.from("profiles").select("id,name,role,org").eq("id", session.user.id).maybeSingle();
  set({ ready: true, session, profile: (data as Profile | null) ?? null });
}

function start() {
  if (started) return;
  started = true;
  const sb = supabase();
  if (!sb) return set({ ready: true });
  sb.auth.getSession().then(({ data }) => loadProfile(data.session));
  sb.auth.onAuthStateChange((_e, session) => {
    if (session?.user.id !== state.session?.user.id) loadProfile(session);
    else set({ session });
  });
}

export function subscribeAuth(fn: () => void) {
  start();
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
export const getAuth = () => state;
export const getServerAuth = () => SERVER;

export async function refreshProfile() {
  await loadProfile(state.session);
}

/** Arabic messages for the errors people actually meet. */
export function authError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "البريد أو كلمة المرور غير صحيحة.";
  if (m.includes("already registered") || m.includes("already been registered")) return "هذا البريد مسجّل من قبل. سجّلي الدخول بدلًا من ذلك.";
  if (m.includes("email not confirmed")) return "لم يتم تأكيد البريد بعد. افتحي الرسالة التي وصلتك واضغطي رابط التأكيد.";
  if (m.includes("password") && m.includes("6")) return "كلمة المرور يجب أن تكون 6 أحرف على الأقل.";
  if (m.includes("rate limit") || m.includes("too many")) return "محاولات كثيرة. انتظري قليلًا ثم حاولي مرة أخرى.";
  if (m.includes("fetch") || m.includes("network")) return "لا يوجد اتصال بالخادم. تأكدي من الإنترنت.";
  return "حدث خطأ: " + message;
}
