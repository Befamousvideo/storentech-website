import "server-only";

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
