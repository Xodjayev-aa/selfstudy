"use client";

import Link from "next/link";
import {
  ArrowRight, Award, Bell, BookOpenCheck, Bot, Braces, Code2, Flame,
  GraduationCap, ListChecks, Sparkles, Trophy,
} from "lucide-react";
import { useStore } from "@/lib/store";
import {
  lessonHref, moduleProgress, nextLesson, totalProgress, trackProgress, tracks,
} from "@/lib/curriculum";
import { useAi } from "@/components/AiTutor";

const TRACK_ICONS: Record<string, typeof Code2> = { python: Code2, css: Braces };

function StatCard({ icon: Icon, value, label, tint }: { icon: typeof Flame; value: string; label: string; tint: string }) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <span className={`inline-grid h-9 w-9 place-items-center rounded-xl ${tint}`}><Icon className="h-5 w-5" /></span>
      <p className="mt-3 text-2xl font-extrabold tracking-tight">{value}</p>
      <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{label}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { checked, user, supabaseConfigured, profile } = useStore();
  const { setOpen } = useAi();
  const overall = totalProgress(checked);
  const next = nextLesson(checked);
  const firstName = profile.displayName?.split(" ")[0] || user?.user_metadata?.full_name?.split(" ")[0];
  const xp = checked && Object.values(checked).filter(Boolean).length * 10;

  return (
    <div className="space-y-8">
      {/* hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 p-6 text-white sm:p-10">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-20 right-32 h-48 w-48 rounded-full bg-fuchsia-400/20 blur-2xl" aria-hidden />
        <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <Sparkles className="h-3.5 w-3.5" /> Beginner → Advanced · 100% free tier
        </p>
        <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          {firstName ? `Welcome back, ${firstName}.` : "Your path to real Python & CSS."}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-indigo-100 sm:text-base">
          Short lessons with line-by-line “what does what” breakdowns, copyable code,
          interactive checklists, an AI tutor on call, and Telegram nudges so you actually finish.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {next ? (
            <Link href={lessonHref(next)}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-700 shadow transition hover:bg-indigo-50">
              {overall.doneChecks ? "Continue learning" : "Start lesson 1"} <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-indigo-700">
              <Trophy className="h-4 w-4" /> Whole curriculum complete — incredible!
            </span>
          )}
          <button onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25">
            <Bot className="h-4 w-4" /> Ask the AI Helper
          </button>
        </div>
      </section>

      {/* stats */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Your progress">
        <StatCard icon={ListChecks} value={`${overall.pct}%`} label="Checkpoints done" tint="bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300" />
        <StatCard icon={BookOpenCheck} value={`${overall.doneLessons}/${overall.totalLessons}`} label="Lessons complete" tint="bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" />
        <StatCard icon={Flame} value={`${xp}`} label="XP earned (10 per checkpoint)" tint="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300" />
        <StatCard icon={Award} value={overall.doneLessons === overall.totalLessons && overall.totalLessons > 0 ? "🏆" : `${trackProgress("python", checked).doneLessons + trackProgress("css", checked).doneLessons} lessons`}
          label="Keep the streak alive" tint="bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300" />
      </section>

      {/* guest / sync notice */}
      {supabaseConfigured && !user && (
        <div className="flex flex-col gap-2 rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-4 text-sm dark:border-indigo-900 dark:bg-indigo-950/50 sm:flex-row sm:items-center">
          <GraduationCap className="h-5 w-5 shrink-0 text-indigo-600 dark:text-indigo-300" />
          <p className="flex-1">
            You're browsing as a <b>guest</b> — progress is saved in this browser.{" "}
            <b>Continue with Google</b> (top right) syncs it to Supabase so it follows you anywhere.
          </p>
          <Link href="/settings" className="font-semibold text-indigo-700 underline-offset-2 hover:underline dark:text-indigo-300">Settings →</Link>
        </div>
      )}

      {/* continue card */}
      {next && overall.doneChecks > 0 && (
        <Link href={lessonHref(next)}
          className="group flex items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-800">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-indigo-600 text-white"><BookOpenCheck className="h-6 w-6" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">Up next · {next.moduleTitle}</span>
            <span className="block truncate text-lg font-bold">{next.title}</span>
            <span className="block text-sm text-zinc-500">{next.track === "python" ? "Python" : "CSS"} · ~{next.minutes} min</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-zinc-400 transition group-hover:translate-x-1 group-hover:text-indigo-600" />
        </Link>
      )}

      {/* tracks */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-extrabold tracking-tight">Your tracks</h2>
          <Link href="/roadmap" className="text-sm font-semibold text-indigo-600 hover:underline dark:text-indigo-400">Full roadmap →</Link>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {tracks.filter((t) => !t.comingSoon).map((track) => {
            const Icon = TRACK_ICONS[track.id] ?? Code2;
            const p = trackProgress(track.id, checked);
            const isPy = track.id === "python";
            return (
              <article key={track.id}
                className="rounded-3xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <header className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className={`grid h-11 w-11 place-items-center rounded-2xl text-white ${isPy ? "bg-amber-500" : "bg-violet-600"}`}>
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="text-lg font-extrabold leading-tight">{track.title}</h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">{track.tagline}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-bold dark:bg-zinc-800">{p.pct}%</span>
                </header>
                <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className={`h-full rounded-full transition-all duration-500 ${isPy ? "bg-amber-500" : "bg-violet-500"}`} style={{ width: `${p.pct}%` }} />
                </div>
                <ul className="mt-5 space-y-1">
                  {track.modules.map((m) => {
                    const mp = moduleProgress(m, checked);
                    return (
                      <li key={m.slug}>
                        <Link href={`/roadmap#${track.id}-${m.slug}`}
                          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition hover:bg-zinc-100 dark:hover:bg-zinc-800">
                          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${mp.pct === 100 ? "bg-emerald-500 text-white" : "bg-zinc-200 text-zinc-600 dark:bg-zinc-700 dark:text-zinc-300"}`}>
                            {mp.pct === 100 ? "✓" : m.order}
                          </span>
                          <span className="flex-1 font-medium">{m.title}</span>
                          <span className="text-xs text-zinc-400">{m.level} · {m.lessons.length} lessons</span>
                          <span className="w-14 text-right text-xs font-semibold text-zinc-500">{mp.pct}%</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>

        {/* coming soon: C++ architecture placeholder */}
        <div className="flex flex-col items-center gap-2 rounded-3xl border border-dashed border-zinc-300 p-6 text-center dark:border-zinc-700 sm:flex-row sm:text-left">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"><Code2 className="h-6 w-6" /></span>
          <div className="flex-1">
            <h3 className="font-bold">C++ track — architecture ready</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              The curriculum engine is data-driven: a future <code className="font-mono text-xs">content-cpp.mjs</code> drops
              straight into the same JSON pipeline — same lessons UI, checklists, AI tutor and progress.
            </p>
          </div>
          <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300">Coming soon</span>
        </div>
      </section>

      {/* how it works */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: ListChecks, title: "Every lesson ends with checkpoints", text: "Read it, study the line-by-line breakdown, run the code, do the mini-challenge. Tick each one — your progress bars everywhere update instantly." },
          { icon: Bot, title: "Stuck? Ask the AI Helper", text: "Highlight any puzzling line and tap “Use selected text”. The tutor (Groq, free tier) knows your lesson title and answers at your level — key stays server-side." },
          { icon: Bell, title: "Telegram keeps you honest", text: "Paste your chat ID in Settings for module-completion celebrations and a daily study reminder via a free GitHub Actions cron." },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"><Icon className="h-5 w-5" /></span>
            <h3 className="mt-3 text-[15px] font-bold">{title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">{text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
