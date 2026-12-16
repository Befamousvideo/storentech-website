import { NextResponse } from "next/server";
import {
  answerChat,
  type ChatComplete,
  type ChatStream,
} from "@/lib/chat/answer";
import {
  chatFailureReason,
  oidcTokenFromHeaders,
  redactLogSecrets,
  resolveGatewayCredential,
} from "@/lib/chat/enabled";
import { faqFallback, type ChatReply } from "@/lib/chat/faq-fallback";
import { logChatTurn, scheduleChatLog } from "@/lib/chat/log-session";
import { parseChatClientContext } from "@/lib/chat/session-context";
import { elapsedMs, emptyTiming, formatServerTiming, type ChatTiming } from "@/lib/chat/timing";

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

function scheduleTurnLog(
  body: unknown,
  question: string,
  reply: ChatReply,
  timing: ChatTiming,
  turnIndex: number,
) {
  const ctx = parseChatClientContext(body);
  if (!ctx.sessionId) return;
  scheduleChatLog(() =>
    logChatTurn({
      ...ctx,
      turnIndex,
      question,
      answer: reply.text,
      mode: reply.mode,
      ttftMs: timing.gatewayTtftMs,
      totalMs: timing.totalMs,
    }),
  );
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

export function wantsChatStream(request: Request) {
  return (request.headers.get("accept") ?? "").includes("text/event-stream");
}

function replyPayload(reply: ChatReply, timing: ChatTiming) {
  return {
    ok: true,
    mode: reply.mode,
    text: reply.text,
    intent: reply.intent,
    entryId: reply.entryId,
    knowledgeVersion: reply.knowledgeVersion,
    sources: reply.sources,
    matched: reply.matched,
    showHandoff: reply.showHandoff,
    showCallbackForm: Boolean(reply.showCallbackForm),
    timing,
  };
}

function jsonReply(reply: ChatReply, timing: ChatTiming) {
  const response = NextResponse.json(replyPayload(reply, timing));
  response.headers.set("X-Chat-Mode", reply.mode);
  response.headers.set("Server-Timing", formatServerTiming(timing));
  return response;
}

function logFallback(reason: string, timing?: ChatTiming) {
  console.info(
    JSON.stringify({
      scope: "chat",
      outcome: "faq_fallback",
      reason: redactLogSecrets(reason),
      ...(timing ?? {}),
    }),
  );
}

function sseFrame(data: unknown) {
  return `data: ${JSON.stringify(data)}\n\n`;
}

function sseResponse(
  write: (send: (data: unknown) => void) => void | Promise<void>,
  timing: ChatTiming,
  mode: ChatReply["mode"],
) {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const send = (data: unknown) => {
        controller.enqueue(encoder.encode(sseFrame(data)));
      };
      Promise.resolve(write(send))
        .then(() => controller.close())
        .catch((error) => {
          logFallback(chatFailureReason(error), timing);
          send({
            type: "replace",
            mode: "matched",
            text: faqFallback("").text,
            timing,
          });
          controller.close();
        });
    },
  });
  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
      "X-Chat-Mode": mode,
      "Server-Timing": formatServerTiming(timing),
    },
  });
}

export async function handleChatPost(
  request: Request,
  complete: ChatComplete,
  stream?: ChatStream,
) {
  const started = performance.now();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    const timing = emptyTiming();
    timing.parseMs = elapsedMs(started);
    timing.totalMs = timing.parseMs;
    return NextResponse.json(
      { ok: false, error: "Invalid JSON.", timing },
      {
        status: 400,
        headers: { "Server-Timing": formatServerTiming(timing) },
      },
    );
  }

  const streamRequested = wantsChatStream(request) && Boolean(stream);

  try {
    const apiKey = await resolveGatewayCredential(
      oidcTokenFromHeaders(request.headers),
    );

    if (streamRequested && stream) {
      const encoderTiming = emptyTiming();
      return sseResponse(async (send) => {
        let streamed = "";
        send({ type: "start", mode: "ai" });
        const result = await answerChat({
          body,
          ip: clientAddress(request),
          complete,
          stream,
          onSafeDelta: (delta) => {
            streamed += delta;
            send({ type: "delta", text: delta });
          },
          oidcToken: apiKey,
        });
        if (!result.ok) {
          send({
            type: "done",
            mode: "matched",
            text: result.error,
            timing: result.timing,
          });
          return;
        }
        scheduleTurnLog(
          body,
          latestUserQuery(body),
          result.reply,
          result.timing,
          result.userTurns,
        );
        if (result.reply.mode !== "ai") {
          send({
            type: "replace",
            mode: result.reply.mode,
            text: result.reply.text,
            showCallbackForm: Boolean(result.reply.showCallbackForm),
            timing: result.timing,
          });
          return;
        }
        send({
          type: "done",
          mode: result.reply.mode,
          text: result.reply.text,
          showCallbackForm: Boolean(result.reply.showCallbackForm),
          timing: result.timing,
        });
      }, encoderTiming, "ai");
    }

    const result = await answerChat({
      body,
      ip: clientAddress(request),
      complete,
      oidcToken: apiKey,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error, timing: result.timing },
        {
          status: result.status,
          headers: { "Server-Timing": formatServerTiming(result.timing) },
        },
      );
    }

    scheduleTurnLog(
      body,
      latestUserQuery(body),
      result.reply,
      result.timing,
      result.userTurns,
    );
    return jsonReply(result.reply, result.timing);
  } catch (error) {
    const timing = emptyTiming();
    timing.totalMs = elapsedMs(started);
    logFallback(chatFailureReason(error), timing);
    return jsonReply(faqFallback(latestUserQuery(body)), timing);
  }
}
