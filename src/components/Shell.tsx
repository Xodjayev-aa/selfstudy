"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot, Check, Download, Gauge, LogOut, Map, Menu, Moon, Route, Settings,
  Sun, X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { supabaseBrowser } from "@/lib/supabase";
import { totalProgress } from "@/lib/curriculum";
import { useAi } from "./AiTutor";

/* ── theme toggle ─────────────────────────────────────────────── */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem("codepath-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = stored ? stored === "dark" : prefersDark;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("codepath-theme", next ? "dark" : "light");
  };
  return (
    <button onClick={toggle} aria-label="Toggle dark mode" title="Toggle dark / light"
      className="grid h-9 w-9 place-items-center rounded-lg text-zinc-600 transition hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white">
      {dark ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
    </button>
  );
}

/* ── PWA install button (Chrome/Edge desktop + Android) ───────── */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}
export function InstallButton({ compact = false }: { compact?: boolean }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const { showToast } = useStore();

  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches) { setInstalled(true); return; }
    const onBip = (e: Event) => { e.preventDefault(); setDeferred(e as BeforeInstallPromptEvent); };
    const onInstalled = () => { setInstalled(true); setDeferred(null); };
    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onBip); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  if (installed) return null;
  const click = async () => {
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice.catch(() => ({ outcome: "dismissed" }));
      if (choice.outcome === "accepted") showToast("CodePath installed — find it on your desktop / home screen");
    } else {
      showToast("Browser menu (⋯) → “Install app” / “Add to home screen”");
    }
  };
  return (
    <button onClick={click}
      className={compact
        ? "grid h-9 w-9 place-items-center rounded-lg text-zinc-600 hover:bg-zinc-200/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
        : "flex w-full items-center gap-2.5 rounded-xl border border-dashed border-zinc-300 px-3 py-2.5 text-sm font-medium text-zinc-700 transition hover:border-indigo-400 hover:text-indigo-700 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-indigo-500 dark:hover:text-indigo-300"}
      title="Install CodePath as an app">
      <Download className="h-4.5 w-4.5 shrink-0" />
      {!compact && <span>Install app</span>}
      {!compact && <span className="ml-auto text-[10px] text-zinc-400">PWA · offline-ready</span>}
    </button>
  );
}

/* ── Google sign-in / user chip ───────────────────────────────── */
export function AuthControl() {
  const { user, supabaseConfigured, showToast } = useStore();
  const [busy, setBusy] = useState(false);

  const signIn = async () => {
    const sb = supabaseBrowser();
    if (!sb) { showToast("Supabase isn't configured yet — browsing as guest"); return; }
    setBusy(true);
    const { error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) { showToast("Google sign-in failed — try again"); setBusy(false); }
  };
  const signOut = async () => {
    await supabaseBrowser()?.auth.signOut();
    showToast("Signed out — progress stays saved on this device");
  };

  if (!supabaseConfigured) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300" title="Add Supabase keys in .env.local to enable Google sign-in">
        Guest mode
      </span>
    );
  }
  if (user) {
    const name = (user.user_metadata?.full_name as string) || user.email || "Learner";
    const avatar = user.user_metadata?.avatar_url as string | undefined;
    return (
      <span className="inline-flex items-center gap-2">
        {avatar
          ? // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" className="h-8 w-8 rounded-full" referrerPolicy="no-referrer" />
          : <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-600 text-xs font-bold text-white">{name[0]?.toUpperCase()}</span>}
        <span className="hidden max-w-[120px] truncate text-sm font-medium lg:block">{name}</span>
        <button onClick={signOut} aria-label="Sign out" title="Sign out"
          className="grid h-8 w-8 place-items-center rounded-lg text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white">
          <LogOut className="h-4 w-4" />
        </button>
      </span>
    );
  }
  return (
    <button onClick={signIn} disabled={busy}
      className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-700 disabled:opacity-60 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200">
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
        <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"/>
        <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.3v3.1A12 12 0 0 0 12 24z"/>
        <path fill="#FBBC05" d="M5.4 14.4A7.2 7.2 0 0 1 5 12c0-.8.1-1.6.4-2.4V6.5H1.3A12 12 0 0 0 0 12c0 1.9.5 3.7 1.3 5.3l4.1-2.9z"/>
        <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l2.7-2.6A11.9 11.9 0 0 0 12 0a12 12 0 0 0-10.7 6.5l4.1 3.1C6.3 6.8 8.9 4.7 12 4.7z"/>
      </svg>
      {busy ? "Redirecting…" : "Continue with Google"}
    </button>
  );
}

/* ── service worker registration ──────────────────────────────── */
export function PwaRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);
  return null;
}

/* ── app shell: sidebar (desktop) + topbar & drawer (mobile) ──── */
const NAV = [
  { href: "/", label: "Dashboard", icon: Gauge },
  { href: "/roadmap", label: "Course Roadmap", icon: Map },
  { href: "/settings", label: "Settings", icon: Settings },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1" aria-label="Main">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname?.startsWith(href);
        return (
          <Link key={href} href={href} onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white"
            }`}>
            <Icon className="h-4.5 w-4.5" /> {label}
          </Link>
        );
      })}
    </nav>
  );
}

function OverallProgress() {
  const { checked } = useStore();
  const p = totalProgress(checked);
  return (
    <div className="rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">
      <div className="flex items-baseline justify-between">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Overall progress</p>
        <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{p.pct}%</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500" style={{ width: `${p.pct}%` }} />
      </div>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        {p.doneChecks}/{p.totalChecks} checkpoints · {p.doneLessons}/{p.totalLessons} lessons
      </p>
    </div>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm">
        <Route className="h-5 w-5" />
      </span>
      <span className="leading-tight">
        <span className="block text-[15px] font-extrabold tracking-tight">CodePath</span>
        <span className="block text-[10px] font-medium uppercase tracking-widest text-zinc-400">Python · CSS · future C++</span>
      </span>
    </Link>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { setOpen } = useAi();
  const pathname = usePathname();

  useEffect(() => { setMenuOpen(false); }, [pathname]);

  return (
    <div className="min-h-dvh">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col gap-5 border-r border-zinc-200 bg-white/80 p-5 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80 lg:flex">
        <Logo />
        <NavLinks />
        <OverallProgress />
        <div className="mt-auto space-y-2">
          <InstallButton />
          <p className="px-1 text-[11px] leading-relaxed text-zinc-400">
            Guests: progress lives in this browser. Sign in with Google to sync it to Supabase — free tier, 2 minutes in the README.
          </p>
        </div>
      </aside>

      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/85 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/85 lg:ml-72">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 lg:hidden"
            onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <span className="lg:hidden"><Logo /></span>
          <span className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <span className="hidden md:inline-flex"><ThemeToggle /></span>
            <span className="md:hidden"><InstallButton compact /></span>
            <button onClick={() => setOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-500">
              <Bot className="h-4 w-4" /> <span className="hidden sm:inline">AI Helper</span>
            </button>
            <AuthControl />
          </span>
        </div>
      </header>

      {/* mobile drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setMenuOpen(false)} />
          <div className="drawer-in absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col gap-5 bg-white p-5 shadow-2xl dark:bg-zinc-950">
            <div className="flex items-center justify-between">
              <Logo />
              <button onClick={() => setMenuOpen(false)} aria-label="Close" className="rounded-lg p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800"><X className="h-5 w-5" /></button>
            </div>
            <NavLinks onNavigate={() => setMenuOpen(false)} />
            <OverallProgress />
            <div className="mt-auto space-y-2">
              <div className="flex items-center justify-between rounded-xl bg-zinc-100 px-3 py-2 dark:bg-zinc-900">
                <span className="text-sm font-medium">Dark mode</span><ThemeToggle />
              </div>
              <InstallButton />
            </div>
          </div>
        </div>
      )}

      <main className="lg:ml-72">
        <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</div>
        <footer className="mx-auto max-w-6xl px-4 pb-24 pt-4 text-xs text-zinc-400 sm:px-6 lg:pb-8">
          <p className="flex flex-wrap items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-emerald-500" />
            CodePath — free-tier stack: Next.js · Supabase · Groq · Telegram · PWA. Keyboard: ⌘K not needed, everything is one tap away.
          </p>
        </footer>
      </main>

      {/* mobile AI shortcut lives in the AI drawer itself; nothing extra here */}
    </div>
  );
}
