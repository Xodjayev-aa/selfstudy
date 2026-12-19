"use client";

import { useMemo, useState } from "react";
import {
  Bell, Bot, Check, Download, Eraser, ExternalLink, GraduationCap, MessageCircle,
  SendHorizonal, Sparkles, User,
} from "lucide-react";
import { useStore, type ProfileSettings } from "@/lib/store";
import { AuthControl } from "@/components/Shell";
import { allLessons, lessonKey } from "@/lib/curriculum";

const BOT_USERNAME = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || "CodePathStudyBot";

function Toggle({
  label, description, value, onChange, disabled,
}: { label: string; description: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
      </div>
      <button role="switch" aria-checked={value} disabled={disabled} onClick={() => onChange(!value)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-40 ${value ? "bg-indigo-600" : "bg-zinc-300 dark:bg-zinc-700"}`}>
        <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${value ? "left-[22px]" : "left-0.5"}`} />
      </button>
    </div>
  );
}

function Card({ title, icon: Icon, children }: { title: string; icon: typeof User; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"><Icon className="h-4.5 w-4.5" /></span>
        {title}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function SettingsPage() {
  const { profile, updateProfile, user, supabaseConfigured, showToast, checked, notes, resetAll } = useStore();
  const [draft, setDraft] = useState<ProfileSettings>(profile);
  const [syncKey, setSyncKey] = useState(0);
  const [testing, setTesting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // keep draft in sync when remote profile loads (once per user)
  const userKey = user?.id ?? "guest";
  const [seenUserKey, setSeenUserKey] = useState(userKey);
  if (userKey !== seenUserKey) { setSeenUserKey(userKey); setDraft(profile); }

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(profile),
    [draft, profile],
  );

  const savedNotes = useMemo(
    () => allLessons.filter((l) => (notes[lessonKey(l)] ?? "").trim().length > 0),
    [notes],
  );

  const save = () => {
    updateProfile(draft);
    setSyncKey((k) => k + 1);
    showToast("Settings saved ✓");
  };

  const sendTest = async () => {
    if (!draft.telegramChatId.trim()) { showToast("Paste your Telegram chat ID first"); return; }
    setTesting(true);
    try {
      const res = await fetch("/api/notify-telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "test", chatId: draft.telegramChatId.trim(), name: draft.displayName || undefined }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) showToast("Test message sent — check Telegram 📬");
      else showToast(data?.error ?? "Couldn't send. Is TELEGRAM_BOT_TOKEN set on the server?");
    } catch { showToast("Network error — try again"); }
    finally { setTesting(false); }
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ checked, notes, profile }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "codepath-progress.json"; a.click();
    URL.revokeObjectURL(url);
  };

  const inputCls = "w-full rounded-xl border border-zinc-300 bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-700";

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
        <p className="mt-1.5 text-zinc-500 dark:text-zinc-400">
          Account, Telegram reminders and your data. Everything here is free-tier and takes a minute.
        </p>
      </header>

      {/* Account */}
      <Card title="Account" icon={User}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            {user && (user.user_metadata?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.user_metadata.avatar_url as string} alt="" className="h-11 w-11 rounded-full" referrerPolicy="no-referrer" />
            ) : (
              <span className="grid h-11 w-11 place-items-center rounded-full bg-indigo-600 text-base font-bold text-white">
                {(profile.displayName || user.email || "L")[0].toUpperCase()}
              </span>
            ))}
            <div>
              <p className="font-bold">{user ? (profile.displayName || (user.user_metadata?.full_name as string) || user.email) : "Guest learner"}</p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                {user ? user.email : supabaseConfigured
                  ? "Progress is stored in this browser only — sign in to sync it."
                  : "Browsing as guest. Add Supabase keys (see README) to enable Google sign-in & sync."}
              </p>
            </div>
          </div>
          <AuthControl />
        </div>
        <label className="mt-5 block">
          <span className="text-sm font-semibold">Display name</span>
          <input className={inputCls + " mt-1.5"} value={draft.displayName}
            onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
            placeholder="e.g. Aisha" autoComplete="name" />
          <span className="mt-1 block text-xs text-zinc-400">Used in Telegram messages (“Nice work, Aisha!”).</span>
        </label>
      </Card>

      {/* Telegram */}
      <Card title="Telegram notifications" icon={MessageCircle}>
        <div className="grid gap-3 rounded-2xl bg-zinc-50 p-4 text-sm dark:bg-zinc-800/60 sm:grid-cols-3">
          {[
            { n: "1", t: "Open the bot", d: <>Tap <b>Start</b> on <a className="font-semibold text-sky-600 hover:underline dark:text-sky-400" href={`https://t.me/${BOT_USERNAME}`} target="_blank" rel="noreferrer">@{BOT_USERNAME}</a> <ExternalLink className="inline h-3 w-3" /></> },
            { n: "2", t: "Get your Chat ID", d: <>Message <b>@userinfobot</b> — it replies with your numeric ID. (Or open <span className="font-mono text-xs">api.telegram.org/bot&lt;TOKEN&gt;/getUpdates</span> after messaging your bot.)</> },
            { n: "3", t: "Paste it below", d: <>Save, then hit <b>Send test</b> — a message should land instantly.</> },
          ].map((s) => (
            <div key={s.n} className="flex gap-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sky-500 text-xs font-extrabold text-white">{s.n}</span>
              <div><p className="font-bold leading-tight">{s.t}</p><p className="mt-0.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{s.d}</p></div>
            </div>
          ))}
        </div>

        <label className="mt-5 block">
          <span className="text-sm font-semibold">Telegram Chat ID</span>
          <input className={inputCls + " mt-1.5 font-mono"} value={draft.telegramChatId}
            onChange={(e) => setDraft({ ...draft, telegramChatId: e.target.value.replace(/[^\d-]/g, "") })}
            placeholder="e.g. 123456789" inputMode="numeric" autoComplete="off" />
        </label>

        <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
          <Toggle label="Daily study reminder" description="One friendly nudge a day (GitHub Actions cron → /api/notify-telegram). Turn off to silence." value={draft.dailyReminders}
            onChange={(v) => setDraft({ ...draft, dailyReminders: v })} />
          <Toggle label="Milestone celebrations" description="Instant 🎉 when you finish a whole module's checklist." value={draft.milestoneAlerts}
            onChange={(v) => setDraft({ ...draft, milestoneAlerts: v })} />
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button onClick={save} disabled={!dirty}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-40">
            <Check className="h-4 w-4" /> Save settings
          </button>
          <button onClick={sendTest} disabled={testing}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800">
            <SendHorizonal className="h-4 w-4" /> {testing ? "Sending…" : "Send test message"}
          </button>
          {dirty && <span className="text-xs text-amber-600 dark:text-amber-400">Unsaved changes</span>}
          <span key={syncKey} className="sr-only" />
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-zinc-400">
          <Bot className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          The bot token lives only on the server (<span className="font-mono">TELEGRAM_BOT_TOKEN</span> env). This page can ask the
          server to message a chat ID — never the token itself.
        </p>
      </Card>

      {/* Study data */}
      <Card title="Your study data" icon={GraduationCap}>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-zinc-50 py-4 dark:bg-zinc-800/60">
            <p className="text-xl font-extrabold">{Object.values(checked).filter(Boolean).length}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">Checkpoints</p>
          </div>
          <div className="rounded-2xl bg-zinc-50 py-4 dark:bg-zinc-800/60">
            <p className="text-xl font-extrabold">{savedNotes.length}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">Notes</p>
          </div>
          <div className="rounded-2xl bg-zinc-50 py-4 dark:bg-zinc-800/60">
            <p className="text-xl font-extrabold">{user ? "☁️ Synced" : "💾 Local"}</p>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">Storage</p>
          </div>
        </div>

        {savedNotes.length > 0 && (
          <ul className="mt-4 max-h-56 space-y-2 overflow-y-auto pr-1">
            {savedNotes.map((l) => (
              <li key={lessonKey(l)} className="rounded-xl bg-zinc-50 px-3.5 py-2.5 text-sm dark:bg-zinc-800/60">
                <a className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400" href={`/learn/${l.track}/${l.moduleSlug}/${l.slug}`}>{l.title}</a>
                <p className="mt-0.5 line-clamp-2 text-zinc-500 dark:text-zinc-400">{notes[lessonKey(l)]}</p>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={exportData}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-300 px-4 py-2 text-sm font-semibold transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
            <Download className="h-4 w-4" /> Export progress (JSON)
          </button>
          {confirmReset ? (
            <>
              <button onClick={() => { resetAll(); setConfirmReset(false); }}
                className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500">
                <Eraser className="h-4 w-4" /> Yes, clear progress on this device
              </button>
              <button onClick={() => setConfirmReset(false)} className="rounded-full px-4 py-2 text-sm font-semibold text-zinc-500">Cancel</button>
            </>
          ) : (
            <button onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950">
              <Eraser className="h-4 w-4" /> Reset local progress
            </button>
          )}
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-zinc-400">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Signed-in users: Supabase rows stay in the cloud until you delete them there (Supabase dashboard → Table Editor).
          Reset here only clears the local copy.
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-xs text-zinc-400">
          <Bell className="h-3.5 w-3.5" /> Daily reminders fire from GitHub Actions — see README to enable the cron secrets.
        </p>
      </Card>
    </div>
  );
}
