"use client";

/**
 * Collapsible Groq-powered AI Helper drawer.
 * Lesson pages register their context via AiContext; the drawer can also
 * capture the user's current text selection ("Explain this line…").
 * The GROQ_API_KEY never reaches the browser — see /api/ai-tutor.
 */
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from "react";
import { Bot, Loader2, SendHorizonal, Sparkles, TextSelect, X } from "lucide-react";
import { usePathname } from "next/navigation";

export interface LessonAiContext {
  title: string;
  moduleTitle: string;
  track: string;
  language: string;
  lessonSlug?: string;
}

interface AiState {
  open: boolean;
  setOpen: (v: boolean) => void;
  context: LessonAiContext | null;
  setContext: (c: LessonAiContext | null) => void;
  askAboutSelection: () => void;
}

const Ctx = createContext<AiState>({ open: false, setOpen: () => {}, context: null, setContext: () => {}, askAboutSelection: () => {} });
export const useAi = () => useContext(Ctx);

interface Msg { role: "user" | "assistant"; content: string }

const QUICK_ACTIONS: { id: string; label: string; prompt: string }[] = [
  { id: "explain15", label: "Explain like I'm 15", prompt: "Explain the key idea of this lesson like I'm 15 years old: simple words, one everyday analogy, no jargon without defining it." },
  { id: "exercise", label: "Give me a practice exercise", prompt: "Give me one small practice exercise for this lesson. Don't solve it — just set it up, say what 'good' looks like, and give one hint." },
  { id: "quiz", label: "Quiz me (3 questions)", prompt: "Quiz me with 3 questions about this lesson, one at a time conceptually but listed together. Hide the answers inside <details> style: write 'Answer:' upside-down style explanations after each? No — list questions only, and put answers at the very bottom under a 'Answers' heading." },
  { id: "summarize", label: "Summarize this lesson", prompt: "Summarize this lesson in at most 5 bullet points, then one sentence on what to practise next." },
];

export function AiProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [context, setContext] = useState<LessonAiContext | null>(null);
  const [pendingSelection, setPendingSelection] = useState<string>("");
  const askAboutSelection = useCallback(() => {
    const sel = window.getSelection()?.toString().trim() ?? "";
    if (sel) setPendingSelection(sel.slice(0, 1200));
    setOpen(true);
  }, []);
  const value = useMemo(
    () => ({ open, setOpen, context, setContext, askAboutSelection }),
    [open, context, askAboutSelection],
  );
  return (
    <Ctx.Provider value={value}>
      {children}
      <AiDrawer pendingSelection={pendingSelection} clearPending={() => setPendingSelection("")} />
    </Ctx.Provider>
  );
}

function AiDrawer({ pendingSelection, clearPending }: { pendingSelection: string; clearPending: () => void }) {
  const { open, setOpen, context } = useAi();
  const pathname = usePathname();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selection, setSelection] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // clear context when navigating away from a lesson
  useEffect(() => { if (!pathname?.startsWith("/learn/")) { /* keep last context for dashboard use */ } }, [pathname]);

  // a pending selection from the lesson page drops straight into the composer
  useEffect(() => {
    if (pendingSelection) { setSelection(pendingSelection); clearPending(); setOpen(true); }
  }, [pendingSelection, clearPending]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  const send = useCallback(async (text: string, action?: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setError(null);
    setMessages((m) => [...m, { role: "user", content: selection && action !== "selection-skip" ? `About: “${selection}”\n${q}` : q }]);
    setBusy(true);
    try {
      const res = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, { role: "user", content: q }],
          lesson: context ?? undefined,
          selection: selection || undefined,
          action,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error ?? "The AI tutor is busy right now. Please try again in a moment.");
        return;
      }
      setMessages((m) => [...m, { role: "assistant", content: data.reply ?? "(empty reply)" }]);
      setSelection("");
    } catch {
      setError("Couldn't reach the tutor. Check your connection and try again.");
    } finally { setBusy(false); }
  }, [busy, messages, context, selection]);

  if (!open) return null;

  const grabSelection = () => {
    const sel = window.getSelection()?.toString().trim() ?? "";
    if (sel) { setSelection(sel.slice(0, 1200)); setError(null); }
    else setError("No text selected — highlight a line in the lesson first, then tap this button.");
  };

  return (
    <div className="fixed inset-0 z-[70] flex justify-end" role="dialog" aria-label="AI Helper">
      <button aria-label="Close AI Helper" className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <aside className="drawer-in relative flex h-full w-full flex-col bg-white shadow-2xl dark:bg-zinc-900 sm:w-[430px]">
        <header className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white"><Bot className="h-5 w-5" /></span>
            <div>
              <p className="text-sm font-bold leading-tight">AI Helper</p>
              <p className="text-[11px] leading-tight text-zinc-500 dark:text-zinc-400">
                {context ? `${context.track === "python" ? "Python" : "CSS"} · ${context.title}` : "Powered by Groq (free tier)"}
              </p>
            </div>
          </div>
          <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div ref={scrollRef} className="nice-scroll flex-1 space-y-3 overflow-y-auto px-4 py-4">
          {messages.length === 0 && (
            <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-100">
              <p className="flex items-center gap-1.5 font-semibold"><Sparkles className="h-4 w-4" /> Ask me anything about this lesson</p>
              <p className="mt-1.5 text-indigo-900/80 dark:text-indigo-200/80">
                I can see which lesson you're on{context ? <> (<b>{context.title}</b>)</> : null}. Highlight any line of code first,
                then tap <b>“Use selected text”</b> and ask me to explain it.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {QUICK_ACTIONS.map((a) => (
                  <button key={a.id} onClick={() => void send(a.prompt, a.id)}
                    className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-100 dark:bg-zinc-800 dark:text-indigo-200 dark:hover:bg-zinc-700">
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <div className={
                m.role === "user"
                  ? "max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-indigo-600 px-3.5 py-2.5 text-sm text-white"
                  : "max-w-[92%] whitespace-pre-wrap rounded-2xl rounded-bl-md bg-zinc-100 px-3.5 py-2.5 text-sm leading-relaxed text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
              }>{m.content}</div>
            </div>
          ))}

          {busy && (
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Thinking…
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200" role="alert">
              {error}
            </div>
          )}
        </div>

        <div className="border-t border-zinc-200 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 dark:border-zinc-800">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            <button onClick={grabSelection}
              className="inline-flex items-center gap-1 rounded-full border border-zinc-300 px-2.5 py-1 text-[11px] font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800">
              <TextSelect className="h-3.5 w-3.5" /> Use selected text
            </button>
            {selection && (
              <span className="inline-flex max-w-[240px] items-center gap-1.5 rounded-full bg-indigo-100 px-2.5 py-1 text-[11px] font-medium text-indigo-900 dark:bg-indigo-900 dark:text-indigo-100">
                <span className="truncate">“{selection}”</span>
                <button aria-label="Clear selection" onClick={() => setSelection("")}><X className="h-3 w-3" /></button>
              </span>
            )}
            <span className="ml-auto hidden text-[10px] text-zinc-400 sm:block">Groq free tier · may be slow at peak</span>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); void send(input); setInput(""); }}
            className="flex items-end gap-2"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input); setInput(""); } }}
              rows={2}
              placeholder={context ? `Ask about “${context.title}”…` : "Ask about this lesson…"}
              className="max-h-28 flex-1 resize-none rounded-xl border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-zinc-700"
            />
            <button type="submit" disabled={busy || !input.trim()}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-500 disabled:opacity-40"
              aria-label="Send">
              <SendHorizonal className="h-4.5 w-4.5" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
