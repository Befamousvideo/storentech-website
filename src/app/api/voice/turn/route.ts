import { NextResponse } from "next/server";
import { logChatTurn, scheduleChatLog } from "@/lib/chat/log-session";
import { parseChatClientContext } from "@/lib/chat/session-context";
import { stripVisitorLeaks } from "@/lib/chat/visitor-copy";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { isVoiceChatEnabled } from "@/lib/voice-chat/config";

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status });
}

export async function POST(request: Request) {
  if (!isVoiceChatEnabled()) {
    return json({ ok: false, error: "disabled" }, 403);
  }

  const limited = checkRateLimit(`voice-turn:${clientIp(request)}`, 10 * 60 * 1000, 40);
  if (!limited.ok) {
    return json({ ok: false, error: "Try again in a few minutes." }, 429);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid JSON." }, 400);
  }

  const record =
    body !== null && typeof body === "object" ? (body as Record<string, unknown>) : {};
  const ctx = parseChatClientContext(body);
  if (!ctx.sessionId) {
    return json({ ok: false, error: "Invalid session." }, 400);
  }

  const question = typeof record.question === "string" ? record.question : "";
  const answer = typeof record.answer === "string" ? record.answer : "";
  const turnIndex =
    typeof record.turnIndex === "number" ? record.turnIndex : Number(record.turnIndex);
  if (!question.trim() || !answer.trim() || !Number.isFinite(turnIndex)) {
    return json({ ok: false, error: "Invalid turn." }, 400);
  }

  scheduleChatLog(() =>
    logChatTurn({
      ...ctx,
      turnIndex,
      question,
      answer: stripVisitorLeaks(answer),
      mode: "voice",
      ttftMs: null,
      totalMs: null,
    }),
  );

  return json({ ok: true });
}
