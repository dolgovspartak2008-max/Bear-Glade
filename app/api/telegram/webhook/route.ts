import { NextResponse } from "next/server";
import { handleTelegramUpdate } from "@/lib/telegram/handler";

export async function POST(request: Request) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  const provided = request.headers.get("x-telegram-bot-api-secret-token");
  if (!expected || provided !== expected) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    await handleTelegramUpdate(await request.json());
    return NextResponse.json({ ok: true });
  } catch {
    console.error("Telegram webhook processing failed");
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
