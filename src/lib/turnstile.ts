import "server-only";

export const TURNSTILE_SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/** Shown when a token is missing or Cloudflare says it is not valid. */
export const TURNSTILE_ERROR =
  "Could not verify this request. Refresh the page and try again.";

type Env = Record<string, string | undefined>;

export function readTurnstileSecret(env: Env = process.env) {
  return env.TURNSTILE_SECRET_KEY?.trim() ?? "";
}

export function readTurnstileToken(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export type TurnstileVerifyResult =
  | { ok: true; skipped: boolean }
  | { ok: false; error: string };

export async function verifyTurnstileToken({
  token,
  remoteip,
  env = process.env,
}: {
  token: unknown;
  remoteip?: string | null;
  env?: Env;
}): Promise<TurnstileVerifyResult> {
  const secret = readTurnstileSecret(env);
  if (!secret) {
    console.warn(
      "TURNSTILE_SECRET_KEY is unset; skipping Turnstile verification.",
    );
    return { ok: true, skipped: true };
  }

  const responseToken = readTurnstileToken(token);
  if (!responseToken) {
    return { ok: false, error: TURNSTILE_ERROR };
  }

  const body = new URLSearchParams({
    secret,
    response: responseToken,
  });
  const ip = remoteip?.trim();
  if (ip) {
    body.set("remoteip", ip);
  }

  try {
    const response = await fetch(TURNSTILE_SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!response.ok) {
      return { ok: false, error: TURNSTILE_ERROR };
    }
    const payload = (await response.json()) as { success?: unknown };
    if (payload.success === true) {
      return { ok: true, skipped: false };
    }
    return { ok: false, error: TURNSTILE_ERROR };
  } catch {
    return { ok: false, error: TURNSTILE_ERROR };
  }
}
