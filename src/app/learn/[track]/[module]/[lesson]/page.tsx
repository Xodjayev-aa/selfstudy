"use client";

import { use, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle, ArrowLeft, ArrowRight, Bot, Check, ChevronRight, Clock3,
  NotebookPen, PartyPopper, Swords, TextSelect,
} from "lucide-react";
import CodeBlock from "@/components/CodeBlock";
import { useStore } from "@/lib/store";
import { useAi } from "@/components/AiTutor";
import {
  checkKey, findLesson, findModule, lessonComplete, lessonDoneCount, lessonHref,
  lessonKey, moduleComplete, neighbours,
} from "@/lib/curriculum";

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-3">
      <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">{kicker}</p>
      <h2 className="text-xl font-extrabold tracking-tight">{title}</h2>
    </div>
  );
}

export default function LessonPage({
  params,
}: { params: Promise<{ track: string; module: string; lesson: string }> }) {
  const { track, module: moduleSlug, lesson: lessonSlug } = use(params);
  const lesson = findLesson(track, moduleSlug, lessonSlug);
  const mod = findModule(track, moduleSlug);
  const { checked, notes, toggleCheck, saveNote, profile, showToast } = useStore();
  const { setOpen, setContext, askAboutSelection } = useAi();
  const [noteDraft, setNoteDraft] = useState<string | null>(null);
  const [justCompletedModule, setJustCompletedModule] = useState(false);
  const milestoneSentFor = useRef<string>("");

  // register AI context for this lesson
  useEffect(() => {
    if (lesson) {
      setContext({
        title: lesson.title, moduleTitle: lesson.moduleTitle,
        track: lesson.track, language: lesson.language, lessonSlug: lesson.slug,
      });
    }
    return () => setContext(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track, moduleSlug, lessonSlug]);

  const savedNote = lesson ? (notes[lessonKey(lesson)] ?? "") : "";
  useEffect(() => { setNoteDraft(null); }, [lessonSlug]);

  const doneCount = lesson ? lessonDoneCount(lesson, checked) : 0;
  const pct = lesson ? Math.round((doneCount / lesson.checklist.length) * 100) : 0;
  const nav = useMemo(() => (lesson ? neighbours(lesson) : {}), [lesson]);

  if (!lesson || !mod) notFound();

  const onToggle = (itemId: string) => {
    const wasComplete = moduleComplete(mod, checked);
    toggleCheck(lesson, itemId);
    // after toggling, recompute with the flipped value
    const flipped = { ...checked, [checkKey(lesson, itemId)]: !checked[checkKey(lesson, itemId)] };
    const nowComplete = moduleComplete(mod, flipped) && !wasComplete;
    if (nowComplete) {
      setJustCompletedModule(true);
      showToast(`🎉 Module complete: ${mod.title}`);
      // instant Telegram celebration (server holds the bot token)
      const chatId = profile.telegramChatId.trim();
      if (chatId && profile.milestoneAlerts && milestoneSentFor.current !== mod.slug) {
        milestoneSentFor.current = mod.slug;
        void fetch("/api/notify-telegram", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "milestone", chatId,
            moduleTitle: mod.title, track: lesson.track,
            name: profile.displayName || undefined,
          }),
        }).catch(() => {});
      }
    }
    if (lessonComplete(lesson, flipped) && !lessonComplete(lesson, checked)) {
      showToast("Lesson complete — nice work! 🚀");
    }
    setTimeout(() => setJustCompletedModule(false), 6000);
  };

  const saveMyNote = () => {
    if (noteDraft === null) return;
    saveNote(lessonKey(lesson), noteDraft);
    showToast("Note saved" + (profile.telegramChatId ? "" : " (on this device)"));
  };

  return (
    <article className="mx-auto max-w-3xl">
      {/* breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="hover:text-indigo-600">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/roadmap#${lesson.track}-${lesson.moduleSlug}`} className="hover:text-indigo-600">
          {lesson.track === "python" ? "Python" : "CSS"} · {lesson.moduleTitle}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-zinc-800 dark:text-zinc-200">{lesson.title}</span>
      </nav>

      <header className="mt-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className={`rounded-full px-2.5 py-1 font-bold ${lesson.track === "python" ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300" : "bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300"}`}>
            {lesson.track === "python" ? "Python" : "CSS"}
          </span>
          <span className="rounded-full bg-zinc-100 px-2.5 py-1 font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">{mod.level}</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 font-semibold text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
            <Clock3 className="h-3.5 w-3.5" /> ~{lesson.minutes} min
          </span>
        </div>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{lesson.title}</h1>
        <p className="mt-2 text-zinc-500 dark:text-zinc-400">{mod.description}</p>
        <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Lesson checkpoint progress">
          <div className="bg-emerald-500 transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-1.5 text-xs text-zinc-400">{doneCount}/{lesson.checklist.length} checkpoints done</p>
      </header>

      {justCompletedModule && (
        <div className="pop-in mt-5 flex items-center gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200" role="status">
          <PartyPopper className="h-5 w-5 shrink-0" />
          Module complete: {mod.title}!{profile.telegramChatId && profile.milestoneAlerts ? " A celebration is on its way to your Telegram 📬" : ""}
        </div>
      )}

      <div className="mt-8 space-y-10">
        {/* What it is */}
        <section aria-labelledby="what-it-is">
          <SectionTitle kicker="01 · Concept" title="What It Is" />
          <div className="space-y-3 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-200">
            {lesson.what.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </section>

        {/* Code + breakdown */}
        <section aria-labelledby="what-does-what">
          <SectionTitle kicker="02 · Code" title="What Does What" />
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              Read it, then copy it into your editor and run it. <span className="hidden sm:inline">Highlight any line and ask the AI Helper to explain it.</span>
            </p>
            <span className="ml-auto flex gap-2">
              <button onClick={askAboutSelection}
                className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-950">
                <TextSelect className="h-3.5 w-3.5" /> Ask AI about selection
              </button>
              <button onClick={() => setOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500">
                <Bot className="h-3.5 w-3.5" /> AI Helper
              </button>
            </span>
          </div>

          <CodeBlock code={lesson.code} language={lesson.language} filename={lesson.filename} />

          <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-zinc-100 text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                  <th className="px-4 py-2.5 font-bold" scope="col">Line / snippet</th>
                  <th className="px-4 py-2.5 font-bold" scope="col">What it does</th>
                </tr>
              </thead>
              <tbody>
                {lesson.breakdown.map(([snippet, explains], i) => (
                  <tr key={i} className={i % 2 ? "bg-zinc-50 dark:bg-zinc-900/50" : "bg-white dark:bg-zinc-950"}>
                    <td className="px-4 py-3 align-top">
                      <code className="rounded-md bg-zinc-900 px-2 py-1 font-mono text-[12px] leading-relaxed text-amber-200 dark:bg-zinc-800">{snippet}</code>
                    </td>
                    <td className="px-4 py-3 leading-relaxed text-zinc-700 dark:text-zinc-200">{explains}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Common mistakes */}
        <section aria-labelledby="common-mistakes">
          <SectionTitle kicker="03 · Watch out" title="Common Mistakes" />
          <ul className="space-y-2.5">
            {lesson.mistakes.map((m, i) => (
              <li key={i} className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
                <AlertTriangle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Mini challenge */}
        <section aria-labelledby="mini-challenge">
          <SectionTitle kicker="04 · Your turn" title="Mini-Challenge" />
          <div className="flex gap-3 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 px-5 py-4 text-white shadow-sm">
            <Swords className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="text-[15px] leading-relaxed">{lesson.challenge}</p>
          </div>
          <p className="mt-2 text-sm text-zinc-500">
            Stuck for more than ~10 minutes? That's the AI Helper's moment — ask for a hint, not the answer.
          </p>
        </section>

        {/* Checklist */}
        <section aria-labelledby="checklist" className="rounded-3xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">05 · Prove it</p>
              <h2 className="text-xl font-extrabold tracking-tight">Lesson Checklist</h2>
            </div>
            <span className="text-sm font-bold text-zinc-500">{doneCount}/{lesson.checklist.length}</span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
            <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <ul className="mt-5 space-y-2">
            {lesson.checklist.map((item) => {
              const key = checkKey(lesson, item.id);
              const isDone = !!checked[key];
              return (
                <li key={item.id}>
                  <label className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isDone ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200"
                           : "hover:bg-zinc-50 dark:hover:bg-zinc-800/70"
                  }`}>
                    <input type="checkbox" checked={isDone} onChange={() => onToggle(item.id)}
                      className="peer sr-only" aria-label={item.label} />
                    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg border-2 transition ${
                      isDone ? "border-emerald-500 bg-emerald-500 text-white" : "border-zinc-300 text-transparent dark:border-zinc-600"
                    }`} aria-hidden>
                      <Check className="h-4 w-4" strokeWidth={3} />
                    </span>
                    <span className={isDone ? "line-through decoration-emerald-500/70" : ""}>{item.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-zinc-400">
            Progress saves automatically{profile.telegramChatId ? " — and finishing a whole module celebrates in your Telegram." : "."}
          </p>
        </section>

        {/* Notes */}
        <section aria-labelledby="notes" className="rounded-3xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">06 · Remember it</p>
          <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <NotebookPen className="h-5 w-5 text-indigo-500" /> Your notes
          </h2>
          <textarea
            value={noteDraft ?? savedNote}
            onChange={(e) => setNoteDraft(e.target.value)}
            rows={4}
            placeholder="Jot the one-sentence version you'd tell a friend… e.g. “flex: 1 = grow+shrink, basis 0 — content size ignored.”"
            className="mt-3 w-full resize-y rounded-xl border border-zinc-300 bg-transparent px-3.5 py-2.5 text-sm leading-relaxed outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-700"
            aria-label="Lesson notes"
          />
          <div className="mt-2 flex items-center gap-3">
            <button onClick={saveMyNote} disabled={noteDraft === null || noteDraft === savedNote}
              className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-zinc-700 disabled:opacity-40 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200">
              Save note
            </button>
            <span className="text-xs text-zinc-400">
              {savedNote ? "Saved ✓" : "No note yet for this lesson"}
            </span>
          </div>
        </section>

        {/* prev / next */}
        <nav className="flex flex-col gap-3 pb-4 sm:flex-row" aria-label="Lesson navigation">
          {nav.prev ? (
            <Link href={lessonHref(nav.prev)} className="group flex flex-1 items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3.5 transition hover:border-indigo-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-800">
              <ArrowLeft className="h-5 w-5 shrink-0 text-zinc-400 transition group-hover:-translate-x-0.5" />
              <span><span className="block text-[11px] font-bold uppercase tracking-wide text-zinc-400">Previous lesson</span>
              <span className="block truncate text-sm font-bold">{nav.prev.title}</span></span>
            </Link>
          ) : <span className="flex-1" />}
          {nav.next ? (
            <Link href={lessonHref(nav.next)} className="group flex flex-1 items-center justify-end gap-3 rounded-2xl bg-indigo-600 px-4 py-3.5 text-right text-white shadow-sm transition hover:bg-indigo-500">
              <span><span className="block text-[11px] font-bold uppercase tracking-wide text-indigo-200">Next lesson</span>
              <span className="block truncate text-sm font-bold">{nav.next.title}</span></span>
              <ArrowRight className="h-5 w-5 shrink-0 transition group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <Link href="/roadmap" className="group flex flex-1 items-center justify-end gap-3 rounded-2xl bg-emerald-600 px-4 py-3.5 text-right text-white shadow-sm transition hover:bg-emerald-500">
              <span><span className="block text-[11px] font-bold uppercase tracking-wide text-emerald-100">Track finished</span>
              <span className="block text-sm font-bold">Back to roadmap 🏁</span></span>
              <ArrowRight className="h-5 w-5 shrink-0" />
            </Link>
          )}
        </nav>
      </div>
    </article>
  );
}
