import { getVercelOidcTokenSync } from "@vercel/oidc";
import { describe, expect, it } from "vitest";
import { bindOidcHeader } from "@/lib/chat/oidc-context";

describe("bindOidcHeader", () => {
  it("exposes the request header to getVercelOidcTokenSync", async () => {
    await bindOidcHeader("preview-oidc", async () => {
      expect(getVercelOidcTokenSync()).toBe("preview-oidc");
    });
  });
});
