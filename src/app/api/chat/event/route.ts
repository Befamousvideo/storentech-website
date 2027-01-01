import { NextResponse } from "next/server";
import { parseChatClientContext } from "@/lib/chat/session-context";
import { logChatEvent, scheduleChatLog } from "@/lib/chat/log-session";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

const EVENT_RATE_LIMIT = 30;
const EVENT_RATE_WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  const limited = checkRateLimit(
    `chat-event:${clientIp(request)}`,
    EVENT_RATE_WINDOW_MS,
    EVENT_RATE_LIMIT,
  );
  if (!limited.ok) {
    return NextResponse.json({ ok: false, error: "Try again in a few minutes." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const record =
    body !== null && typeof body === "object" ? (body as Record<string, unknown>) : null;
  const eventType = record?.eventType === "book_a_call_click" ? "book_a_call_click" : null;
  const ctx = parseChatClientContext(body);
  if (!eventType || !ctx.sessionId) {
    return NextResponse.json({ ok: false, error: "Invalid event." }, { status: 400 });
  }

  scheduleChatLog(() => logChatEvent(ctx.sessionId, eventType, ctx.pagePath));
  return NextResponse.json({ ok: true });
}
