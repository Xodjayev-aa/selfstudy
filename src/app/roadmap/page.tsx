"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Braces, Check, ChevronRight, Clock3, Code2, Lock } from "lucide-react";
import { useStore } from "@/lib/store";
import {
  allModules, lessonComplete, lessonHref, moduleComplete, moduleProgress, trackProgress, tracks,
} from "@/lib/curriculum";

const LEVEL_STYLES: Record<string, string> = {
  Beginner: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  Intermediate: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  Advanced: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
};

export default function RoadmapPage() {
  const { checked } = useStore();

  // scroll to #track-module anchor after first paint (sidebar/dashboard links use it)
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight">Course Roadmap</h1>
        <p className="mt-2 max-w-2xl text-zinc-500 dark:text-zinc-400">
          Two full tracks, Beginner → Advanced. Modules unlock in spirit, not in chains —
          peek ahead whenever you're curious, but the sequence is designed so each step
          uses exactly what the previous one taught.
        </p>
      </header>

      {tracks.filter((t) => !t.comingSoon).map((track) => {
        const p = trackProgress(track.id, checked);
        const isPy = track.id === "python";
        const Icon = isPy ? Code2 : Braces;
        return (
          <section key={track.id} aria-label={`${track.title} track`} className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`grid h-11 w-11 place-items-center rounded-2xl text-white ${isPy ? "bg-amber-500" : "bg-violet-600"}`}>
                <Icon className="h-6 w-6" />
              </span>
              <div className="flex-1">
                <h2 className="text-xl font-extrabold leading-tight">{track.title}</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">{track.tagline}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-2.5 w-32 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className={`h-full rounded-full ${isPy ? "bg-amber-500" : "bg-violet-500"}`} style={{ width: `${p.pct}%` }} />
                </div>
                <span className="text-sm font-bold">{p.pct}%</span>
              </div>
            </div>

            <ol className="space-y-3">
              {allModules.filter((m) => m.track.id === track.id).map((m) => {
                const mp = moduleProgress(m, checked);
                const done = moduleComplete(m, checked);
                return (
                  <li key={m.slug} id={`${track.id}-${m.slug}`}
                    className="scroll-mt-24 rounded-3xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                    <details open={mp.pct > 0 && !done} className="group">
                      <summary className="flex cursor-pointer list-none items-center gap-4 p-5 [&::-webkit-details-marker]:hidden">
                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-extrabold ${
                          done ? "bg-emerald-500 text-white" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                        }`}>
                          {done ? <Check className="h-5 w-5 pop-in" /> : m.order}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-bold sm:text-lg">{m.title}</span>
                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${LEVEL_STYLES[m.level]}`}>{m.level}</span>
                            {done && <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Module complete 🎉</span>}
                          </span>
                          <span className="mt-0.5 block truncate text-sm text-zinc-500 dark:text-zinc-400">{m.description}</span>
                        </span>
                        <span className="hidden shrink-0 items-center gap-1 text-xs text-zinc-400 sm:flex"><Clock3 className="h-3.5 w-3.5" /> ~{m.minutes} min</span>
                        <span className="shrink-0 text-right">
                          <span className="block text-sm font-bold">{mp.pct}%</span>
                          <span className="block text-[11px] text-zinc-400">{mp.done}/{mp.total} checkpoints</span>
                        </span>
                        <ChevronRight className="h-5 w-5 shrink-0 text-zinc-400 transition group-open:rotate-90" />
                      </summary>
                      <div className="border-t border-zinc-100 px-5 py-4 dark:border-zinc-800">
                        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                          <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${mp.pct}%` }} />
                        </div>
                        <ul className="space-y-1.5">
                          {m.lessons.map((l) => {
                            const complete = lessonComplete(l, checked);
                            return (
                              <li key={l.slug}>
                                <Link href={lessonHref(l)}
                                  className="group/link flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${complete ? "bg-emerald-500 text-white" : "border-2 border-zinc-300 text-transparent dark:border-zinc-600"}`}>
                                    <Check className="h-3.5 w-3.5" />
                                  </span>
                                  <span className={`flex-1 font-medium ${complete ? "text-zinc-400 line-through decoration-emerald-500/60" : ""}`}>{l.title}</span>
                                  <span className="hidden items-center gap-1 text-xs text-zinc-400 sm:flex"><Clock3 className="h-3.5 w-3.5" /> {l.minutes} min</span>
                                  <ChevronRight className="h-4 w-4 text-zinc-300 transition group-hover/link:translate-x-0.5 group-hover/link:text-indigo-500" />
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                        {m.order > 1 && mp.pct === 0 && (
                          <p className="mt-3 flex items-center gap-1.5 text-xs text-zinc-400">
                            <Lock className="h-3.5 w-3.5" /> Sequential track — most useful after module {m.order - 1}, but nothing stops you peeking.
                          </p>
                        )}
                      </div>
                    </details>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}
