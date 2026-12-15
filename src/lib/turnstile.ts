import "server-only";

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export async function verifyTurnstile(input: {
  token: string;
  ip: string;
  env?: Record<string, string | undefined>;
}): Promise<{ ok: boolean; skipped: boolean }> {
  const env = input.env ?? process.env;
  const secret = env.TURNSTILE_SECRET_KEY?.trim() ?? "";
  if (!secret) {
    return { ok: true, skipped: true };
  }
  const token = input.token.trim();
  if (!token) {
    return { ok: false, skipped: false };
  }

  const body = new URLSearchParams({
    secret,
    response: token,
  });
  if (input.ip && input.ip !== "unknown") {
    body.set("remoteip", input.ip);
  }

  try {
    const response = await fetch(SITEVERIFY, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const payload = (await response.json()) as { success?: boolean };
    return { ok: payload.success === true, skipped: false };
  } catch {
    return { ok: false, skipped: false };
  }
}
