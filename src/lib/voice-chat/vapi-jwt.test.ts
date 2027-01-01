import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  hasVapiJwtCredentials,
  signVapiPublicJwt,
} from "@/lib/voice-chat/vapi-jwt";

describe("vapi public JWT", () => {
  it("signs an HS256 public token that allows a transient assistant", () => {
    const env = {
      VAPI_PRIVATE_API_KEY: "secret-key",
      VAPI_ORG_ID: "11111111-1111-4111-8111-111111111111",
    };
    expect(hasVapiJwtCredentials(env)).toBe(true);
    const token = signVapiPublicJwt(env, 1_700_000_000_000);
    expect(token).toBeTruthy();
    const [, payload] = token!.split(".");
    const claims = JSON.parse(Buffer.from(payload!, "base64url").toString("utf8")) as {
      orgId: string;
      token: { tag: string; restrictions: { allowTransientAssistant: boolean; allowedAssistantIds?: string[] } };
    };
    expect(claims.orgId).toBe(env.VAPI_ORG_ID);
    expect(claims.token.tag).toBe("public");
    expect(claims.token.restrictions.allowTransientAssistant).toBe(true);
    expect(claims.token.restrictions.allowedAssistantIds).toBeUndefined();
  });

  it("keeps JWT signing in a server-only module so node:crypto stays off the client", () => {
    const jwtSource = readFileSync(join(process.cwd(), "src/lib/voice-chat/vapi-jwt.ts"), "utf8");
    const assistantSource = readFileSync(
      join(process.cwd(), "src/lib/voice-chat/website-assistant.ts"),
      "utf8",
    );
    const configSource = readFileSync(join(process.cwd(), "src/lib/voice-chat/config.ts"), "utf8");
    expect(jwtSource.startsWith('import "server-only"')).toBe(true);
    expect(assistantSource.startsWith('import "server-only"')).toBe(true);
    const credentialsSource = readFileSync(
      join(process.cwd(), "src/lib/voice-chat/vapi-credentials.ts"),
      "utf8",
    );
    expect(credentialsSource.startsWith('import "server-only"')).toBe(true);
    expect(configSource).not.toContain("vapi-jwt");
    expect(configSource).not.toContain("vapi-credentials");
    expect(configSource).not.toContain("node:crypto");
  });

  it("expires the public JWT in five minutes", () => {
    const env = {
      VAPI_PRIVATE_API_KEY: "secret-key",
      VAPI_ORG_ID: "11111111-1111-4111-8111-111111111111",
    };
    const now = 1_700_000_000_000;
    const token = signVapiPublicJwt(env, now);
    const [, payload] = token!.split(".");
    const claims = JSON.parse(Buffer.from(payload!, "base64url").toString("utf8")) as {
      iat: number;
      exp: number;
      nbf: number;
    };
    expect(claims.exp - claims.iat).toBe(5 * 60);
    expect(claims.nbf).toBe(claims.iat);
  });

  it("accepts VAPI_PRIVATE_KEY as the signing secret", () => {
    expect(
      hasVapiJwtCredentials({
        VAPI_PRIVATE_KEY: "sk",
        VAPI_ORG_ID: "11111111-1111-4111-8111-111111111111",
      }),
    ).toBe(true);
  });
});
