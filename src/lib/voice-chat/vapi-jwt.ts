import { createHmac } from "node:crypto";
import { site } from "@/lib/site";

function envString(env: Record<string, string | undefined>, key: string) {
  return env[key]?.trim() ?? "";
}

export function vapiPrivateKey(env: Record<string, string | undefined> = process.env) {
  return envString(env, "VAPI_PRIVATE_API_KEY") || envString(env, "VAPI_PRIVATE_KEY");
}

export function vapiOrgId(env: Record<string, string | undefined> = process.env) {
  return envString(env, "VAPI_ORG_ID");
}

export function hasVapiJwtCredentials(
  env: Record<string, string | undefined> = process.env,
) {
  return Boolean(vapiPrivateKey(env) && vapiOrgId(env));
}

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

/**
 * Short-lived public JWT for the Vapi Web SDK.
 * Do not set allowedAssistantIds: that rejects transient assistants and
 * limits overrides to variableValues.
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
    exp: iat + 60 * 60,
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
