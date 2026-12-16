import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "@/lib/turnstile";

const SOURCE_ROOTS = ["src/app", "src/components", "src/lib"];
const SOURCE_EXTENSIONS = new Set([".ts", ".tsx"]);

function collectSourceFiles(root: string, acc: string[] = []): string[] {
  const abs = join(process.cwd(), root);
  const stat = statSync(abs);
  if (stat.isFile()) {
    acc.push(root.replaceAll("\\", "/"));
    return acc;
  }
  for (const name of readdirSync(abs)) {
    const rel = join(root, name).replaceAll("\\", "/");
    if (name === "node_modules" || name.endsWith(".test.ts") || name.endsWith(".test.tsx")) {
      continue;
    }
    const child = join(process.cwd(), rel);
    if (statSync(child).isDirectory()) {
      collectSourceFiles(rel, acc);
    } else if (SOURCE_EXTENSIONS.has(extname(name))) {
      acc.push(rel);
    }
  }
  return acc;
}

describe("verifyTurnstile", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("skips when the secret is missing unless production fail-closed is requested", async () => {
    await expect(
      verifyTurnstile({ token: "tok", ip: "1.1.1.1", env: {} }),
    ).resolves.toEqual({ ok: true, skipped: true });
    await expect(
      verifyTurnstile({
        token: "tok",
        ip: "1.1.1.1",
        requireInProduction: true,
        env: { VERCEL_ENV: "preview" },
      }),
    ).resolves.toEqual({ ok: true, skipped: true });
    await expect(
      verifyTurnstile({
        token: "tok",
        ip: "1.1.1.1",
        requireInProduction: true,
        env: { NEXT_PUBLIC_VERCEL_ENV: "preview" },
      }),
    ).resolves.toEqual({ ok: true, skipped: true });
    await expect(
      verifyTurnstile({
        token: "tok",
        ip: "1.1.1.1",
        env: { VERCEL_ENV: "production" },
      }),
    ).resolves.toEqual({ ok: true, skipped: true });
  });

  it("fails closed in production when the secret is missing and requireInProduction is set", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      verifyTurnstile({
        token: "tok",
        ip: "1.1.1.1",
        requireInProduction: true,
        env: { VERCEL_ENV: "production" },
      }),
    ).resolves.toEqual({ ok: false, skipped: false });
    expect(fetchMock).not.toHaveBeenCalled();
    await expect(
      verifyTurnstile({
        token: "tok",
        ip: "1.1.1.1",
        requireInProduction: true,
        env: { NEXT_PUBLIC_VERCEL_ENV: "production" },
      }),
    ).resolves.toEqual({ ok: false, skipped: false });
  });

  it("verifies with Cloudflare when the secret is set", async () => {
    const fetchMock = vi.fn(async () => Response.json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      verifyTurnstile({
        token: "tok",
        ip: "203.0.113.9",
        requireInProduction: true,
        env: {
          VERCEL_ENV: "production",
          TURNSTILE_SECRET_KEY: "secret",
        },
      }),
    ).resolves.toEqual({ ok: true, skipped: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("only the callback and voice session routes call verifyTurnstile, and they fail closed in production", () => {
    const callers = collectSourceFiles(SOURCE_ROOTS[0]!)
      .concat(collectSourceFiles(SOURCE_ROOTS[1]!), collectSourceFiles(SOURCE_ROOTS[2]!))
      .filter((file) => {
        const text = readFileSync(join(process.cwd(), file), "utf8");
        return (
          text.includes("verifyTurnstile(") &&
          !text.includes("export async function verifyTurnstile")
        );
      })
      .sort();
    expect(callers).toEqual([
      "src/app/api/chat/callback/route.ts",
      "src/app/api/voice/session/route.ts",
    ]);
    for (const file of callers) {
      expect(readFileSync(join(process.cwd(), file), "utf8")).toContain(
        "requireInProduction: true",
      );
    }
    const turnSource = readFileSync(
      join(process.cwd(), "src/app/api/voice/turn/route.ts"),
      "utf8",
    );
    expect(turnSource).not.toContain("verifyTurnstile");
    const contactSource = readFileSync(
      join(process.cwd(), "src/components/ContactForm.tsx"),
      "utf8",
    );
    expect(contactSource).not.toContain("verifyTurnstile");
  });
});
