import { NextResponse } from "next/server";
import { getDemoVoiceCredentials } from "@/lib/demo/credentials";
import { recordDemoPlayOnHubSpot } from "@/lib/demo/hubspot";
import { resolveDemoProspect } from "@/lib/demo/resolve";
import {
  checkRateLimit,
  clientIp,
  DEMO_PLAY_RATE_LIMIT,
} from "@/lib/rate-limit";

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let body: { slug?: unknown };
  try {
    body = (await request.json()) as { slug?: unknown };
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const slug = asString(body.slug);
  if (!slug) {
    return NextResponse.json({ ok: false, error: "Missing slug." }, { status: 400 });
  }

  const resolved = resolveDemoProspect(slug);
  if (resolved.kind === "unknown") {
    return NextResponse.json({ ok: false, error: "Not found." }, { status: 404 });
  }
  if (resolved.kind === "ended") {
    return NextResponse.json({ ok: false, error: "This demo has ended." }, { status: 410 });
  }

  const credentials = getDemoVoiceCredentials(resolved.prospect.vertical);
  if (!credentials.available) {
    return NextResponse.json(
      { ok: false, error: "demo unavailable" },
      { status: 503 },
    );
  }

  const ip = clientIp(request);
  const limited = checkRateLimit(
    `demo-play:${ip}:${slug}`,
    DEMO_PLAY_RATE_LIMIT.windowMs,
    DEMO_PLAY_RATE_LIMIT.max,
  );
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, allowed: false, error: "Daily limit reached." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
    );
  }

  const hubspot = await recordDemoPlayOnHubSpot(resolved.prospect);

  return NextResponse.json({
    ok: true,
    allowed: true,
    recorded: hubspot.recorded,
  });
}
