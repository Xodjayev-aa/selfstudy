"use client";

/**
 * App-wide store: checklist progress, notes, profile settings, auth user,
 * and toasts. Guest mode = localStorage only. When Supabase is configured
 * and the user signs in with Google, the same data syncs to Postgres
 * (lesson_progress / user_notes / profiles) — see supabase/schema.sql.
 */
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabaseBrowser, isSupabaseConfigured } from "./supabase";
import { checkKey, type Lesson } from "./curriculum";

export interface ProfileSettings {
  displayName: string;
  telegramChatId: string;
  dailyReminders: boolean;
  milestoneAlerts: boolean;
}
const defaultProfile: ProfileSettings = {
  displayName: "", telegramChatId: "", dailyReminders: true, milestoneAlerts: true,
};

interface Store {
  checked: Record<string, boolean>;
  notes: Record<string, string>;
  profile: ProfileSettings;
  user: User | null;
  authReady: boolean;
  supabaseConfigured: boolean;
  toggleCheck: (lesson: Lesson, itemId: string) => boolean; // returns new state
  saveNote: (lessonKey: string, text: string) => void;
  updateProfile: (patch: Partial<ProfileSettings>) => void;
  resetAll: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const Ctx = createContext<Store | null>(null);
const LS_CHECKED = "codepath:checked:v1";
const LS_NOTES = "codepath:notes:v1";
const LS_PROFILE = "codepath:profile:v1";

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
}
function writeLS(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [profile, setProfile] = useState<ProfileSettings>(defaultProfile);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userRef = useRef<User | null>(null);
  userRef.current = user;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3600);
  }, []);

  // 1) localStorage first (instant, works offline / as guest)
  useEffect(() => {
    setChecked(readLS(LS_CHECKED, {}));
    setNotes(readLS(LS_NOTES, {}));
    setProfile({ ...defaultProfile, ...readLS<Partial<ProfileSettings>>(LS_PROFILE, {}) });
  }, []);

  // 2) Supabase session + pull remote state, merging guest progress up
  useEffect(() => {
    const sb = supabaseBrowser();
    if (!sb) { setAuthReady(true); return; }

    const pull = async (u: User) => {
      const [prog, noteRows, prof] = await Promise.all([
        sb.from("lesson_progress").select("checklist_key,is_done").eq("user_id", u.id),
        sb.from("user_notes").select("lesson_key,body").eq("user_id", u.id),
        sb.from("profiles").select("display_name,telegram_chat_id,daily_reminders,milestone_alerts").eq("id", u.id).maybeSingle(),
      ]);
      const remoteChecked: Record<string, boolean> = {};
      for (const r of prog.data ?? []) if (r.is_done) remoteChecked[r.checklist_key as string] = true;
      const remoteNotes: Record<string, string> = {};
      for (const r of noteRows.data ?? []) remoteNotes[r.lesson_key as string] = r.body as string;

      setChecked((local) => {
        const merged = { ...local, ...remoteChecked };
        // push any guest-only checks up so nothing is lost on first sign-in
        for (const [k, v] of Object.entries(merged)) {
          if (v && !remoteChecked[k]) void pushCheck(sb, u, k, true);
        }
        writeLS(LS_CHECKED, merged);
        return merged;
      });
      setNotes((local) => {
        const merged = { ...remoteNotes, ...local };
        writeLS(LS_NOTES, merged);
        return merged;
      });
      if (prof.data) {
        setProfile((p) => {
          const next = {
            ...p,
            displayName: (prof.data?.display_name as string) || p.displayName,
            telegramChatId: (prof.data?.telegram_chat_id as string) || p.telegramChatId,
            dailyReminders: prof.data?.daily_reminders ?? p.dailyReminders,
            milestoneAlerts: prof.data?.milestone_alerts ?? p.milestoneAlerts,
          };
          writeLS(LS_PROFILE, next);
          return next;
        });
      }
    };

    sb.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) void pull(u);
      setAuthReady(true);
    });
    const { data: sub } = sb.auth.onAuthStateChange((_e, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) void pull(u);
      setAuthReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const pushCheck = async (
    sb: NonNullable<ReturnType<typeof supabaseBrowser>>, u: User, key: string, done: boolean,
  ) => {
    // key format: track/module/lesson:itemId
    const [path, itemId] = key.split(":");
    const [track, moduleSlug, lessonSlug] = path.split("/");
    await sb.from("lesson_progress").upsert(
      {
        user_id: u.id, track, module_slug: moduleSlug, lesson_slug: lessonSlug,
        checklist_item: itemId, checklist_key: key, is_done: done,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,checklist_key" },
    );
  };

  const toggleCheck = useCallback((lesson: Lesson, itemId: string): boolean => {
    const key = checkKey(lesson, itemId);
    let next = false;
    setChecked((prev) => {
      next = !prev[key];
      const updated = { ...prev, [key]: next };
      writeLS(LS_CHECKED, updated);
      return updated;
    });
    const sb = supabaseBrowser();
    if (sb && userRef.current) void pushCheck(sb, userRef.current, key, next);
    return next;
  }, []);

  const saveNote = useCallback((key: string, text: string) => {
    setNotes((prev) => {
      const updated = { ...prev, [key]: text };
      writeLS(LS_NOTES, updated);
      return updated;
    });
    const sb = supabaseBrowser();
    const u = userRef.current;
    if (sb && u) {
      void sb.from("user_notes").upsert(
        { user_id: u.id, lesson_key: key, body: text, updated_at: new Date().toISOString() },
        { onConflict: "user_id,lesson_key" },
      );
    }
  }, []);

  const updateProfile = useCallback((patch: Partial<ProfileSettings>) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      writeLS(LS_PROFILE, next);
      const sb = supabaseBrowser();
      const u = userRef.current;
      if (sb && u) {
        void sb.from("profiles").upsert({
          id: u.id,
          display_name: next.displayName || null,
          telegram_chat_id: next.telegramChatId || null,
          daily_reminders: next.dailyReminders,
          milestone_alerts: next.milestoneAlerts,
          updated_at: new Date().toISOString(),
        });
      }
      return next;
    });
  }, []);

  const resetAll = useCallback(() => {
    setChecked({}); setNotes({});
    writeLS(LS_CHECKED, {}); writeLS(LS_NOTES, {});
    showToast("Local progress cleared");
  }, [showToast]);

  const value = useMemo<Store>(() => ({
    checked, notes, profile, user, authReady,
    supabaseConfigured: isSupabaseConfigured,
    toggleCheck, saveNote, updateProfile, resetAll, toast, showToast,
  }), [checked, notes, profile, user, authReady, toggleCheck, saveNote, updateProfile, resetAll, toast, showToast]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {toast && (
        <div className="toast-in fixed bottom-20 left-1/2 z-[80] w-max max-w-[92vw] -translate-x-1/2 rounded-full bg-zinc-900 px-4 py-2 text-sm text-white shadow-xl dark:bg-white dark:text-zinc-900 md:bottom-6" role="status">
          {toast}
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useStore(): Store {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
