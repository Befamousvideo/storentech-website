import { NextResponse } from "next/server";
import { answerChat, type ChatComplete } from "@/lib/chat/answer";
import {
  chatFailureReason,
  oidcTokenFromHeaders,
  resolveGatewayCredential,
} from "@/lib/chat/enabled";
import { faqFallback, type ChatReply } from "@/lib/chat/faq-fallback";

export function clientAddress(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 80);
  }
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 80);
  return "unknown";
}

function asRecord(value: unknown) {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

function latestUserQuery(body: unknown): string {
  const record = asRecord(body);
  const messages = record?.messages;
  if (!Array.isArray(messages)) return "";
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = asRecord(messages[i]);
    if (message?.role === "user" && typeof message.content === "string") {
      return message.content.replace(/\u0000/g, "").trim();
    }
  }
  return "";
}

function jsonReply(reply: ChatReply) {
  const response = NextResponse.json({
    ok: true,
    mode: reply.mode,
    text: reply.text,
    intent: reply.intent,
    entryId: reply.entryId,
    knowledgeVersion: reply.knowledgeVersion,
    sources: reply.sources,
    matched: reply.matched,
    showHandoff: reply.showHandoff,
  });
  response.headers.set("X-Chat-Mode", reply.mode);
  return response;
}

function logFallback(reason: string) {
  console.info(JSON.stringify({ scope: "chat", outcome: "faq_fallback", reason }));
}

export async function handleChatPost(request: Request, complete: ChatComplete) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  try {
    const apiKey = await resolveGatewayCredential(
      oidcTokenFromHeaders(request.headers),
    );
    const result = await answerChat({
      body,
      ip: clientAddress(request),
      complete,
      oidcToken: apiKey,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status },
      );
    }

    return jsonReply(result.reply);
  } catch (error) {
    logFallback(chatFailureReason(error));
    return jsonReply(faqFallback(latestUserQuery(body)));
  }
}
