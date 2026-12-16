import "server-only";

import { getVercelOidcToken } from "@vercel/oidc";

/** Non-reasoning Grok so the widget is not waiting on a thinking pass. */
export const DEFAULT_AI_CHAT_MODEL = "spacexai/grok-4.20-non-reasoning" as const;
export const OIDC_TOKEN_HEADER = "x-vercel-oidc-token";

function isTruthy(value: string | undefined) {
  const normalized = value?.trim().toLowerCase();
  return normalized === "1" || normalized === "true" || normalized === "on" || normalized === "yes";
}

function isFalsy(value: string | undefined) {
  const normalized = value?.trim().toLowerCase();
  return normalized === "0" || normalized === "false" || normalized === "off" || normalized === "no";
}

type Env = Record<string, string | undefined>;

export function isProductionDeployment(
  env: Env = process.env,
) {
  return (
    env.VERCEL_ENV === "production" || env.NEXT_PUBLIC_VERCEL_ENV === "production"
  );
}

export function isAiChatRequested(env: Env = process.env) {
  if (isFalsy(env.AI_CHAT_ENABLED)) return false;
  if (isTruthy(env.AI_CHAT_ENABLED)) return true;
  return true;
}

/** Preview and production Vercel Functions can use Gateway OIDC without an API key. */
export function isVercelDeployment(env: Env = process.env) {
  const vercelEnv = env.VERCEL_ENV?.trim() || env.NEXT_PUBLIC_VERCEL_ENV?.trim();
  return (
    env.VERCEL === "1" || vercelEnv === "preview" || vercelEnv === "production"
  );
}

export function chatModelId(env: Env = process.env) {
  const model = env.AI_CHAT_MODEL?.trim() || env.AI_GATEWAY_MODEL?.trim() || "";
  const provider = env.AI_GATEWAY_PROVIDER?.trim() || "";
  if (!model) return DEFAULT_AI_CHAT_MODEL;
  if (model.includes("/") || !provider) return model;
  return `${provider}/${model}`;
}

export function oidcTokenFromHeaders(
  headers?: Headers | { get: (name: string) => string | null } | null,
) {
  return headers?.get(OIDC_TOKEN_HEADER)?.trim() || "";
}

export function hasAiGatewayAccess(
  env: Env = process.env,
  oidcToken = "",
) {
  return Boolean(
    env.AI_GATEWAY_API_KEY?.trim() ||
      env.VERCEL_OIDC_TOKEN?.trim() ||
      oidcToken.trim(),
  );
}

/**
 * Live generative answers when a gateway credential exists (API key or OIDC),
 * including production. On Vercel Preview/Production the AI SDK can mint OIDC
 * even if this process cannot read `x-vercel-oidc-token` yet, so those
 * deployments still take the Gateway path. Set AI_CHAT_ENABLED=false to opt out.
 *
 * On Vercel Functions the OIDC token is on `x-vercel-oidc-token`, not
 * `process.env.VERCEL_OIDC_TOKEN`. Pass that header value as `oidcToken`.
 */
export function isAiChatLive(
  env: Env = process.env,
  oidcToken = "",
) {
  if (!isAiChatRequested(env)) return false;
  return hasAiGatewayAccess(env, oidcToken) || isVercelDeployment(env);
}

/**
 * Prefer an explicit API key, then the request header, then the env var
 * used by `vercel env pull` / `vercel dev`, then `@vercel/oidc`.
 *
 * Never writes `Symbol.for("@vercel/request-context")` — that slot is
 * read-only on Vercel Functions.
 */
export async function resolveOidcToken(
  headerToken = "",
  env: Env = process.env,
) {
  const fromHeader = headerToken.trim();
  if (fromHeader) return fromHeader;
  const fromEnv = env.VERCEL_OIDC_TOKEN?.trim();
  if (fromEnv) return fromEnv;
  try {
    return (await getVercelOidcToken()).trim();
  } catch {
    return "";
  }
}

/**
 * Bearer for `createGateway({ apiKey })`: AI Gateway key, else OIDC.
 * Failures return "" so the scripted FAQ can take over.
 */
export async function resolveGatewayCredential(
  headerToken = "",
  env: Env = process.env,
) {
  try {
    const fromKey = env.AI_GATEWAY_API_KEY?.trim();
    if (fromKey) return fromKey;
    return await resolveOidcToken(headerToken, env);
  } catch {
    return "";
  }
}

/** Strip tokens, keys, and env values from anything that might be logged. */
export function redactLogSecrets(text: string) {
  return text
    .replace(/vck_[A-Za-z0-9._-]+/gi, "[redacted]")
    .replace(/\bsk_[A-Za-z0-9._-]+/gi, "[redacted]")
    .replace(/\bBearer\s+\S+/gi, "Bearer [redacted]")
    .replace(
      /\b(?:AI_GATEWAY_API_KEY|VERCEL_OIDC_TOKEN|VAPI_PRIVATE(?:_API)?_KEY|OPENAI_API_KEY)\s*[=:]\s*\S+/gi,
      (match) => `${match.split(/[=:]/)[0]}=[redacted]`,
    )
    .replace(/[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, "[redacted]");
}

/** Short, non-secret reason for FAQ fallback logs. */
export function chatFailureReason(error: unknown): string {
  if (!(error instanceof Error)) return "unknown_error";
  const message = redactLogSecrets(error.message)
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
  return message ? `${error.name}: ${message}` : error.name;
}
