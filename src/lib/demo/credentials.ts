import "server-only";
import {
  assistantIdEnvName,
  DEMO_MAX_DURATION_SECONDS,
  type DemoVertical,
  type DemoVoiceCredentials,
} from "@/lib/demo/prospects";

export type { DemoVoiceCredentials };

type EnvMap = Record<string, string | undefined>;

function readEnv(name: string, env: EnvMap) {
  const value = env[name]?.trim();
  return value || null;
}

/**
 * Demo Vapi keys only. Never read the website-voice public key or assistant
 * id used by the Ask a Question widget. Missing keys fail closed: available
 * is false and the widget stays dark.
 */
export function getDemoVoiceCredentials(
  vertical: DemoVertical,
  env: EnvMap = process.env,
): DemoVoiceCredentials {
  const publicKey = readEnv("DEMO_VAPI_PUBLIC_KEY", env);
  const assistantId = readEnv(assistantIdEnvName(vertical), env);
  return {
    available: Boolean(publicKey && assistantId),
    publicKey,
    assistantId,
    maxDurationSeconds: DEMO_MAX_DURATION_SECONDS,
  };
}
