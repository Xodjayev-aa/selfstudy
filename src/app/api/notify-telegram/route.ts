import { NextRequest, NextResponse } from "next/server";
import { supabaseService } from "@/lib/supabase";

/**
 * POST /api/notify-telegram — sends Telegram messages using the bot token,
 * which lives ONLY on the server (TELEGRAM_BOT_TOKEN env).
 *
 * Body variants:
 *  { type: "test" | "milestone" | "reminder", chatId, name?, moduleTitle?, track? }
 *     → message a single chat (milestone celebrations, settings test button).
 *  { type: "daily" }  + header `Authorization: Bearer <CRON_SECRET>`
 *     → the scheduled reminder: reads profiles that opted in (daily_reminders)
 *       via the service-role key and messages each chat ID. Called by the
 *       free GitHub Actions cron in .github/workflows/daily-reminder.yml.
 *
 * GET → health check { ok, telegramConfigured }.
 */
export const runtime = "nodejs";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

async function sendTelegram(token: string, chatId: string, text: string): Promise<boolean> {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
  });
  if (!res.ok) console.error("Telegram send failed", res.status, (await res.text().catch(() => "")).slice(0, 200));
  return res.ok;
}

const firstName = (name?: string | null) => (name?.trim().split(/\s+/)[0] || "there");

function milestoneText(name: string | undefined, moduleTitle: string, track?: string): string {
  const subject = track === "css" ? "CSS" : track === "python" ? "Python" : "CodePath";
  return [
    `🎉 <b>Module complete, ${escapeHtml(firstName(name))}!</b>`,
    ``,
    `You finished <b>${escapeHtml(moduleTitle)}</b> in the ${escapeHtml(subject)} track — every checkpoint ticked.`,
    `Keep the streak going: <a href="${process.env.NEXT_PUBLIC_APP_URL ?? ""}">open CodePath</a> and take the next step.`,
  ].join("\n").replace('href=""', 'href="#"');
}

function dailyText(name: string | null | undefined): string {
  const pick = [
    `⏰ <b>Time for a quick CodePath session, ${escapeHtml(firstName(name))}!</b>\n\n15 focused minutes beats an hour tomorrow. One lesson, one checklist — you've got this.`,
    `👋 <b>Hey ${escapeHtml(firstName(name))} — small step today?</b>\n\nOpen your next lesson and tick a single checkpoint. Momentum loves a tiny win.`,
    `🔥 <b>Daily nudge, ${escapeHtml(firstName(name))}!</b>\n\nYour future self (who can read Python/CSS fluently) says thanks for showing up today.`,
  ];
  return pick[Math.floor(Math.random() * pick.length)];
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    telegramConfigured: Boolean(process.env.TELEGRAM_BOT_TOKEN),
    cronConfigured: Boolean(process.env.CRON_SECRET),
  });
}

export async function POST(req: NextRequest) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return NextResponse.json(
      { error: "Telegram isn't configured on the server yet — set TELEGRAM_BOT_TOKEN (see README → TelegramBot). Your chat ID is saved in settings meanwhile." },
      { status: 503 },
    );
  }

  let body: { type?: string; chatId?: string; name?: string; moduleTitle?: string; track?: string };
  try { body = await req.json(); } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  /* ── scheduled daily reminder (GitHub Actions) ────────────────── */
  if (body.type === "daily") {
    const secret = process.env.CRON_SECRET;
    const provided = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") || req.headers.get("x-cron-secret");
    if (!secret || provided !== secret) {
      return NextResponse.json({ error: "Unauthorized — daily reminders need the CRON_SECRET header." }, { status: 401 });
    }
    const sb = supabaseService();
    if (!sb) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY isn't set — the daily reminder can't read opted-in profiles. Add it (README → Supabase) or send {type:'reminder', chatId} per user." },
        { status: 503 },
      );
    }
    const { data: profiles, error } = await sb
      .from("profiles")
      .select("display_name,telegram_chat_id")
      .eq("daily_reminders", true)
      .not("telegram_chat_id", "is", null);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    let sent = 0;
    for (const p of profiles ?? []) {
      if (p.telegram_chat_id && await sendTelegram(token, String(p.telegram_chat_id), dailyText(p.display_name as string | null))) sent++;
    }
    return NextResponse.json({ ok: true, sent, total: profiles?.length ?? 0 });
  }

  /* ── single-chat messages ─────────────────────────────────────── */
  const chatId = (body.chatId ?? "").trim();
  if (!/^-?\d{5,}$/.test(chatId)) {
    return NextResponse.json({ error: "That doesn't look like a Telegram chat ID (it should be numbers like 123456789). Get it from @userinfobot — see Settings." }, { status: 400 });
  }

  let text: string;
  switch (body.type) {
    case "milestone":
      if (!body.moduleTitle) return NextResponse.json({ error: "moduleTitle is required for milestone messages." }, { status: 400 });
      text = milestoneText(body.name, body.moduleTitle, body.track);
      break;
    case "test":
      text = `✅ <b>CodePath test message!</b>\n\nNotifications are wired up, ${escapeHtml(firstName(body.name))}. Module celebrations and your daily reminder will arrive right here.`;
      break;
    case "reminder":
      text = dailyText(body.name);
      break;
    default:
      return NextResponse.json({ error: `Unknown type "${body.type}". Use test | milestone | reminder | daily.` }, { status: 400 });
  }

  const ok = await sendTelegram(token, chatId, text);
  if (!ok) {
    return NextResponse.json(
      { error: "Telegram couldn't deliver — did you press Start on the bot, and is the chat ID correct?" },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true });
}
