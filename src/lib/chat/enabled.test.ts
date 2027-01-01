import { afterEach, describe, expect, it, vi } from "vitest";
import { getVercelOidcToken } from "@vercel/oidc";
import {
  DEFAULT_AI_CHAT_MODEL,
  chatFailureReason,
  chatModelId,
  hasAiGatewayAccess,
  isAiChatLive,
  isAiChatRequested,
  isProductionDeployment,
  oidcTokenFromHeaders,
  resolveGatewayCredential,
  resolveOidcToken,
} from "@/lib/chat/enabled";

vi.mock("@vercel/oidc", () => ({
  getVercelOidcToken: vi.fn(),
}));

const getToken = vi.mocked(getVercelOidcToken);

describe("AI chat feature flag", () => {
  afterEach(() => {
    getToken.mockReset();
    vi.unstubAllEnvs();
  });

  it("treats NEXT_PUBLIC_VERCEL_ENV=production as a production deployment", () => {
    expect(isProductionDeployment({ NEXT_PUBLIC_VERCEL_ENV: "production" })).toBe(true);
    expect(isProductionDeployment({ VERCEL_ENV: "preview" })).toBe(false);
    expect(isProductionDeployment({ NEXT_PUBLIC_VERCEL_ENV: "preview" })).toBe(false);
  });

  it("is live in production when a key is present", () => {
    const env = {
      AI_CHAT_ENABLED: "true",
      VERCEL_ENV: "production",
      AI_GATEWAY_API_KEY: "test-key",
    };
    expect(isProductionDeployment(env)).toBe(true);
    expect(isAiChatRequested(env)).toBe(true);
    expect(isAiChatLive(env)).toBe(true);
  });

  it("is live in production with an OIDC header token", () => {
    const env = {
      VERCEL_ENV: "production",
    };
    expect(isAiChatLive(env, "preview-oidc")).toBe(true);
  });

  it("opts out when AI_CHAT_ENABLED is false even with a key", () => {
    const env = {
      AI_CHAT_ENABLED: "false",
      VERCEL_ENV: "production",
      AI_GATEWAY_API_KEY: "test-key",
    };
    expect(isAiChatRequested(env)).toBe(false);
    expect(isAiChatLive(env)).toBe(false);
  });

  it("is live on Vercel preview even without a readable token", () => {
    const env = {
      AI_CHAT_ENABLED: "true",
      VERCEL_ENV: "preview",
    };
    expect(hasAiGatewayAccess(env)).toBe(false);
    expect(isAiChatLive(env)).toBe(true);
  });

  it("stays off locally without a gateway key or OIDC token", () => {
    const env = {
      AI_CHAT_ENABLED: "true",
    };
    expect(hasAiGatewayAccess(env)).toBe(false);
    expect(isAiChatLive(env)).toBe(false);
  });

  it("is live on preview with an API key", () => {
    const env = {
      AI_CHAT_ENABLED: "true",
      VERCEL_ENV: "preview",
      AI_GATEWAY_API_KEY: "test-key",
    };
    expect(hasAiGatewayAccess(env)).toBe(true);
    expect(isAiChatLive(env)).toBe(true);
    expect(DEFAULT_AI_CHAT_MODEL).toBe("spacexai/grok-4.20-non-reasoning");
    expect(chatModelId(env)).toBe(DEFAULT_AI_CHAT_MODEL);
  });

  it("is live on preview with only VERCEL_OIDC_TOKEN", () => {
    const env = {
      AI_CHAT_ENABLED: "true",
      VERCEL_ENV: "preview",
      VERCEL_OIDC_TOKEN: "env-oidc",
    };
    expect(hasAiGatewayAccess(env)).toBe(true);
    expect(isAiChatLive(env)).toBe(true);
  });

  it("is live on preview with only the x-vercel-oidc-token header", () => {
    const env = {
      AI_CHAT_ENABLED: "true",
      VERCEL_ENV: "preview",
    };
    expect(hasAiGatewayAccess(env, "header-oidc")).toBe(true);
    expect(isAiChatLive(env, "header-oidc")).toBe(true);
  });

  it("reads the OIDC token from request headers", () => {
    const headers = new Headers({ "x-vercel-oidc-token": " header-oidc " });
    expect(oidcTokenFromHeaders(headers)).toBe("header-oidc");
    expect(oidcTokenFromHeaders(new Headers())).toBe("");
  });

  it("resolves OIDC from the header, then env, then getVercelOidcToken", async () => {
    getToken.mockResolvedValue("sdk-oidc");
    expect(await resolveOidcToken("header-oidc")).toBe("header-oidc");
    expect(
      await resolveOidcToken("", { VERCEL_OIDC_TOKEN: "env-oidc" }),
    ).toBe("env-oidc");
    expect(await resolveOidcToken("", { VERCEL_OIDC_TOKEN: "" })).toBe("sdk-oidc");
    getToken.mockRejectedValue(new Error("missing"));
    expect(await resolveOidcToken("", { VERCEL_OIDC_TOKEN: "" })).toBe("");
  });

  it("prefers AI_GATEWAY_API_KEY, then the OIDC header, then env, then SDK", async () => {
    getToken.mockResolvedValue("sdk-oidc");
    const emptyEnv = {
      AI_GATEWAY_API_KEY: "",
      VERCEL_OIDC_TOKEN: "",
    };
    const fromKey = await resolveGatewayCredential("header-oidc", {
      AI_GATEWAY_API_KEY: "gw-key",
      VERCEL_OIDC_TOKEN: "env-oidc",
    });
    expect(fromKey === "gw-key").toBe(true);
    const fromHeader = await resolveGatewayCredential("header-oidc", {
      ...emptyEnv,
      VERCEL_OIDC_TOKEN: "env-oidc",
    });
    expect(fromHeader === "header-oidc").toBe(true);
    const fromEnv = await resolveGatewayCredential("", {
      ...emptyEnv,
      VERCEL_OIDC_TOKEN: "env-oidc",
    });
    expect(fromEnv === "env-oidc").toBe(true);
    const fromSdk = await resolveGatewayCredential("", emptyEnv);
    expect(fromSdk === "sdk-oidc").toBe(true);
    getToken.mockRejectedValue(new Error("missing"));
    const missing = await resolveGatewayCredential("", emptyEnv);
    expect(missing === "").toBe(true);
  });

  it("formats a short non-secret failure reason", () => {
    expect(chatFailureReason(new TypeError("Cannot assign to read only property"))).toBe(
      "TypeError: Cannot assign to read only property",
    );
    expect(chatFailureReason("nope")).toBe("unknown_error");
    expect(
      chatFailureReason(new Error("gateway 401 vck_live_secretvalue123 AI_GATEWAY_API_KEY=vck_live_secretvalue123")),
    ).not.toMatch(/vck_|secretvalue/i);
    expect(
      chatFailureReason(new Error("gateway 401 vck_live_secretvalue123 AI_GATEWAY_API_KEY=vck_live_secretvalue123")),
    ).toMatch(/\[redacted\]/);
  });

  it("accepts a custom model id", () => {
    expect(
      chatModelId({
        AI_GATEWAY_MODEL: "google/gemini-2.5-flash",
      }),
    ).toBe("google/gemini-2.5-flash");
    expect(
      chatModelId({
        AI_CHAT_MODEL: "spacexai/grok-4.20-non-reasoning",
      }),
    ).toBe("spacexai/grok-4.20-non-reasoning");
  });
});
