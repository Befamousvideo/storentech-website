import { NextResponse } from "next/server";
import { resolveGatewayCredential } from "@/lib/chat/enabled";
import { completeWithGateway } from "@/lib/chat/gateway";
import { CHAT_MAX_TURNS } from "@/lib/chat/guardrails";
import { parseChatSessionId } from "@/lib/chat/session-id";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { isVoiceChatEnabled } from "@/lib/voice-chat/config";
import { filterSpokenVoiceReply } from "@/lib/voice-chat/filter";
import { VOICE_CHAT_INSTRUCTIONS } from "@/lib/voice-chat/prompt";
import { verifyVoiceTurnToken } from "@/lib/voice-chat/turn-token";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 15;

type ChatTurn = { role: "user" | "assistant"; content: string };

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status });
}

function bearerToken(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim() ?? "";
}

function parseTurns(messages: unknown): ChatTurn[] {
  if (!Array.isArray(messages)) return [];
  const turns: ChatTurn[] = [];
  for (const item of messages) {
    if (item === null || typeof item !== "object") continue;
    const row = item as { role?: unknown; content?: unknown };
    if (row.role !== "user" && row.role !== "assistant") continue;
    const content = typeof row.content === "string" ? row.content.replace(/\u0000/g, "").trim() : "";
    if (!content) continue;
    turns.push({ role: row.role, content });
  }
  return turns;
}

function completionPayload(text: string) {
  return {
    id: "voice-llm",
    object: "chat.completion",
    created: Math.floor(Date.now() / 1000),
    model: "storentech-voice",
    choices: [
      {
        index: 0,
        message: { role: "assistant", content: text },
        finish_reason: "stop",
      },
    ],
  };
}

function streamPayload(text: string) {
  const encoder = new TextEncoder();
  const first = JSON.stringify({
    id: "voice-llm",
    object: "chat.completion.chunk",
    created: Math.floor(Date.now() / 1000),
    model: "storentech-voice",
    choices: [{ index: 0, delta: { role: "assistant", content: text }, finish_reason: null }],
  });
  const last = JSON.stringify({
    id: "voice-llm",
    object: "chat.completion.chunk",
    created: Math.floor(Date.now() / 1000),
    model: "storentech-voice",
    choices: [{ index: 0, delta: {}, finish_reason: "stop" }],
  });
  return new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`data: ${first}\n\n`));
      controller.enqueue(encoder.encode(`data: ${last}\n\n`));
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });
}

export async function POST(request: Request) {
  if (!isVoiceChatEnabled()) {
    return json({ error: "disabled" }, 403);
  }

  const url = new URL(request.url);
  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (parsed !== null && typeof parsed === "object") {
      body = parsed as Record<string, unknown>;
    }
  } catch {
    return json({ error: "Invalid JSON." }, 400);
  }

  const sessionId =
    parseChatSessionId(url.searchParams.get("sessionId")) ||
    parseChatSessionId(request.headers.get("x-voice-session-id")) ||
    parseChatSessionId(body.sessionId);
  const turnToken =
    url.searchParams.get("turnToken")?.trim() ||
    bearerToken(request) ||
    (typeof body.turnToken === "string" ? body.turnToken.trim() : "");
  if (!sessionId || !verifyVoiceTurnToken(turnToken, sessionId)) {
    return json({ error: "Unauthorized." }, 401);
  }

  const limited = checkRateLimit(`voice-llm:${clientIp(request)}`, 10 * 60 * 1000, 40);
  if (!limited.ok) {
    return json({ error: "Try again in a few minutes." }, 429);
  }
  const sessionLimited = checkRateLimit(
    `voice-llm-session:${sessionId}`,
    10 * 60 * 1000,
    CHAT_MAX_TURNS,
  );
  if (!sessionLimited.ok) {
    return json({ error: "Try again in a few minutes." }, 429);
  }

  const turns = parseTurns(body.messages);
  const latest = [...turns].reverse().find((row) => row.role === "user");
  if (!latest) {
    return json({ error: "Invalid messages." }, 400);
  }
  const prior = turns.slice(0, turns.lastIndexOf(latest));

  const apiKey = await resolveGatewayCredential();
  let generated = "";
  try {
    generated = await completeWithGateway({
      instructions: VOICE_CHAT_INSTRUCTIONS,
      messages: prior.concat(latest),
      apiKey,
    });
  } catch {
    generated = "";
  }
  const spoken = filterSpokenVoiceReply(generated, latest.content, prior);
  const stream = body.stream !== false;

  if (!stream) {
    return NextResponse.json(completionPayload(spoken));
  }
  return new Response(streamPayload(spoken), {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}
