import { NextResponse } from "next/server";
import { isChatPurgeEnabled, purgeExpiredChatSessions } from "@/lib/chat/purge";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(request: Request) {
  if (!isChatPurgeEnabled()) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      reason: "CHAT_PURGE_ENABLED is not true",
    });
  }
  if (!authorized(request)) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }
  const result = await purgeExpiredChatSessions();
  return NextResponse.json({ ok: true, ...result });
}

export const POST = GET;
