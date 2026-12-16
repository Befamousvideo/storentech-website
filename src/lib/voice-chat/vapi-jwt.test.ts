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

  it("accepts VAPI_PRIVATE_KEY as the signing secret", () => {
    expect(
      hasVapiJwtCredentials({
        VAPI_PRIVATE_KEY: "sk",
        VAPI_ORG_ID: "11111111-1111-4111-8111-111111111111",
      }),
    ).toBe(true);
  });
});
