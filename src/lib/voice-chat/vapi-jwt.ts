import "server-only";
import { createHmac } from "node:crypto";
import { site } from "@/lib/site";
import { vapiOrgId, vapiPrivateKey } from "@/lib/voice-chat/vapi-credentials";

export {
  hasVapiJwtCredentials,
  vapiOrgId,
  vapiPrivateKey,
} from "@/lib/voice-chat/vapi-credentials";

function base64UrlJson(value: unknown) {
  return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
}

export function vapiAllowedOrigins(
  env: Record<string, string | undefined> = process.env,
) {
  const origins = new Set<string>();
  try {
    origins.add(new URL(site.url).origin);
  } catch {
    origins.add("https://www.storentechai.com");
  }
  origins.add("https://storentechai.com");
  const vercel = env.VERCEL_URL?.trim();
  if (vercel) {
    origins.add(vercel.startsWith("http") ? new URL(vercel).origin : `https://${vercel}`);
  }
  if (env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
  }
  return [...origins];
}

/** Vapi allows up to 1 hour; keep website tokens to a few minutes. */
export const VAPI_PUBLIC_JWT_TTL_SECONDS = 5 * 60;

/**
 * Short-lived public JWT for the Vapi Web SDK.
 * Do not set allowedAssistantIds: that rejects transient assistants and
 * limits overrides to variableValues. Docs do not support binding a public
 * token to one transient config, one call, or “no overrides” while still
 * allowing transients.
 */
export function signVapiPublicJwt(
  env: Record<string, string | undefined> = process.env,
  now = Date.now(),
) {
  const secret = vapiPrivateKey(env);
  const orgId = vapiOrgId(env);
  if (!secret || !orgId) return null;
  const iat = Math.floor(now / 1000);
  const header = { alg: "HS256", typ: "JWT" };
  const payload = {
    orgId,
    iat,
    nbf: iat,
    exp: iat + VAPI_PUBLIC_JWT_TTL_SECONDS,
    token: {
      tag: "public" as const,
      restrictions: {
        allowTransientAssistant: true,
        allowedOrigins: vapiAllowedOrigins(env),
      },
    },
  };
  const unsigned = `${base64UrlJson(header)}.${base64UrlJson(payload)}`;
  const sig = createHmac("sha256", secret).update(unsigned).digest("base64url");
  return `${unsigned}.${sig}`;
}
