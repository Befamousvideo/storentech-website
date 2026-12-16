import "server-only";
import { site } from "@/lib/site";

type Env = Record<string, string | undefined>;

export function voiceLlmOrigin(env: Env = process.env) {
  const vercel = env.VERCEL_URL?.trim();
  if (vercel && env.VERCEL_ENV !== "production") {
    return vercel.startsWith("http") ? new URL(vercel).origin : `https://${vercel}`;
  }
  try {
    return new URL(site.url).origin;
  } catch {
    return "https://www.storentechai.com";
  }
}

/** OpenAI-compatible custom-llm URL. Auth is the Authorization header, not the query. */
export function voiceLlmUrl(env: Env = process.env) {
  return new URL("/api/voice/llm", voiceLlmOrigin(env)).toString();
}
