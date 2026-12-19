import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/ai-tutor
 * Server-side proxy to Groq (OpenAI-compatible). GROQ_API_KEY is read ONLY
 * here — it never reaches the browser. Body:
 *   { messages: [{role, content}], lesson?: {title, moduleTitle, track, language},
 *     selection?: string, action?: string }
 */
export const runtime = "nodejs";
export const maxDuration = 30;

const MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";

interface ChatMsg { role: "user" | "assistant" | "system"; content: string }
interface LessonCtx { title?: string; moduleTitle?: string; track?: string; language?: string }

const ACTION_HINTS: Record<string, string> = {
  explain15: "The user picked the 'Explain like I'm 15' preset: use plain words, one everyday analogy, define any unavoidable jargon.",
  exercise: "The user wants a practice exercise: set it up, say what a good attempt looks like, give ONE small hint. Do not solve it.",
  quiz: "The user wants a 3-question quiz: list the questions first, then the answers under a clear 'Answers' heading at the bottom.",
  summarize: "The user wants a tight summary: at most 5 bullet points, then one sentence on what to practise next.",
};

function systemPrompt(lesson?: LessonCtx, selection?: string, action?: string): string {
  const langName = lesson?.track === "css" ? "CSS" : lesson?.track === "python" ? "Python" : "programming";
  const parts = [
    `You are the CodePath AI Helper, a friendly tutor for a beginner-to-advanced ${langName} course.`,
    "Rules: answer at the learner's level (match simple language unless they ask advanced things); be concise (aim < 220 words unless a quiz/exercise needs more); prefer a tiny concrete example over abstract theory; never write code longer than ~10 lines; if asked something unrelated to this lesson, answer briefly then steer back to the lesson.",
  ];
  if (lesson?.title) {
    parts.push(`Current lesson: "${lesson.title}"${lesson.moduleTitle ? ` (module: ${lesson.moduleTitle})` : ""}, track: ${langName}. Assume the learner is reading this lesson right now.`);
  }
  if (selection) {
    parts.push(`The learner highlighted this exact text from the lesson and wants help with it:\n"""\n${selection.slice(0, 1200)}\n"""\nFocus your answer on THAT snippet first.`);
  }
  if (action && ACTION_HINTS[action]) parts.push(ACTION_HINTS[action]);
  return parts.join("\n");
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The AI tutor isn't configured yet — the owner needs to set GROQ_API_KEY on the server (see README). Meanwhile, the lesson checklists still work fully offline." },
      { status: 503 },
    );
  }

  let body: { messages?: ChatMsg[]; lesson?: LessonCtx; selection?: string; action?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const messages = (body.messages ?? [])
    .filter((m) => m && typeof m.content === "string" && (m.role === "user" || m.role === "assistant"))
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (messages.length === 0) {
    return NextResponse.json({ error: "Ask me something first 🙂" }, { status: 400 });
  }

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.4,
        max_tokens: 750,
        messages: [
          { role: "system", content: systemPrompt(body.lesson, body.selection, body.action) },
          ...messages,
        ],
      }),
    });

    if (res.status === 429) {
      return NextResponse.json(
        { error: "⏳ The free AI tutor has hit its rate limit for now (Groq free tier). Take a breather, re-read the breakdown, then try again in a minute or two." },
        { status: 429 },
      );
    }
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("Groq error", res.status, detail.slice(0, 300));
      return NextResponse.json(
        { error: "The AI tutor hit a snag on the server. Please try again shortly." },
        { status: 502 },
      );
    }

    const data = await res.json();
    const reply: string | undefined = data?.choices?.[0]?.message?.content;
    if (!reply) {
      return NextResponse.json({ error: "The tutor replied empty — try rephrasing your question." }, { status: 502 });
    }
    return NextResponse.json({ reply, model: MODEL });
  } catch {
    return NextResponse.json({ error: "Couldn't reach the AI service. Check your connection and try again." }, { status: 502 });
  }
}
