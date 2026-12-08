import { NextResponse } from "next/server";
import { answerChat, type ChatComplete } from "@/lib/chat/answer";
import {
  oidcTokenFromHeaders,
  resolveOidcToken,
} from "@/lib/chat/enabled";
import { bindOidcHeader } from "@/lib/chat/oidc-context";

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

export async function handleChatPost(request: Request, complete: ChatComplete) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const oidcToken = await resolveOidcToken(oidcTokenFromHeaders(request.headers));
  const result = await bindOidcHeader(oidcToken, () =>
    answerChat({
      body,
      ip: clientAddress(request),
      complete,
      oidcToken,
    }),
  );

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.status },
    );
  }

  return NextResponse.json({
    ok: true,
    mode: result.reply.mode,
    text: result.reply.text,
    intent: result.reply.intent,
    entryId: result.reply.entryId,
    knowledgeVersion: result.reply.knowledgeVersion,
    sources: result.reply.sources,
    matched: result.reply.matched,
    showHandoff: result.reply.showHandoff,
  });
}
