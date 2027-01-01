import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getDemoVoiceCredentials } from "@/lib/demo/credentials";
import { assistantIdEnvName } from "@/lib/demo/prospects";

const DEMO_ROOTS = [
  "src/lib/demo",
  "src/components/demo",
  "src/app/api/demo",
  "src/app/for",
];

function collect(root: string, acc: string[] = []): string[] {
  const abs = join(process.cwd(), root);
  for (const name of readdirSync(abs)) {
    const rel = join(root, name);
    const child = join(process.cwd(), rel);
    if (statSync(child).isDirectory()) collect(rel, acc);
    else if (!/\.test\.(ts|tsx)$/.test(name)) acc.push(child);
  }
  return acc;
}

describe("demo Vapi credentials fail closed", () => {
  it("is unavailable when DEMO_VAPI keys are missing", () => {
    expect(
      getDemoVoiceCredentials("hvac", {}),
    ).toEqual({
      available: false,
      publicKey: null,
      assistantId: null,
      maxDurationSeconds: 210,
    });
  });

  it("is unavailable if only the public key is set", () => {
    expect(
      getDemoVoiceCredentials("hvac", {
        DEMO_VAPI_PUBLIC_KEY: "pk_demo",
      }),
    ).toMatchObject({ available: false, assistantId: null });
  });

  it("does not fall back to Sarah's Vapi env vars", () => {
    expect(
      getDemoVoiceCredentials("hvac", {
        NEXT_PUBLIC_VAPI_PUBLIC_KEY: "pk_sarah",
        NEXT_PUBLIC_VAPI_ASSISTANT_ID: "9e0a6184-ccc7-49d2-9ef0-31acfac1cf59",
        VOICE_CHAT_ENABLED: "true",
        DEMO_VAPI_PUBLIC_KEY: "",
        DEMO_VAPI_ASSISTANT_ID_HVAC: "",
      }),
    ).toMatchObject({ available: false, publicKey: null, assistantId: null });
  });

  it("uses DEMO_VAPI_PUBLIC_KEY and DEMO_VAPI_ASSISTANT_ID_HVAC together", () => {
    expect(assistantIdEnvName("hvac")).toBe("DEMO_VAPI_ASSISTANT_ID_HVAC");
    expect(
      getDemoVoiceCredentials("hvac", {
        DEMO_VAPI_PUBLIC_KEY: "pk_demo",
        DEMO_VAPI_ASSISTANT_ID_HVAC: "asst_hvac_demo",
      }),
    ).toEqual({
      available: true,
      publicKey: "pk_demo",
      assistantId: "asst_hvac_demo",
      maxDurationSeconds: 210,
    });
  });

  it("never references Sarah's assistant id or Vapi env names in demo code", () => {
    const files = DEMO_ROOTS.flatMap((root) => collect(root));
    expect(files.length).toBeGreaterThan(5);
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      expect(text, file).not.toContain("9e0a6184-ccc7-49d2-9ef0-31acfac1cf59");
      expect(text, file).not.toMatch(/NEXT_PUBLIC_VAPI_/);
      expect(text, file).not.toMatch(/VOICE_CHAT_ENABLED/);
      expect(text, file).not.toMatch(/VOICE_MAX_SECONDS/);
    }
  });
});
