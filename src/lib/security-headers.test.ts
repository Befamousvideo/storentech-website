import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import {
  CONTENT_SECURITY_POLICY_REPORT_ONLY_VALUE,
  GLOBAL_SECURITY_HEADERS_SOURCE,
  SECURITY_HEADERS,
} from "@/lib/security-headers";

type HeaderRule = {
  source: string;
  headers: { key: string; value: string }[];
};

function collectFiles(root: string, acc: string[] = []): string[] {
  const abs = join(process.cwd(), root);
  if (!existsSync(abs)) return acc;
  const stat = statSync(abs);
  if (stat.isFile()) {
    acc.push(abs);
    return acc;
  }
  for (const name of readdirSync(abs)) {
    if (name === "node_modules" || name === ".next") continue;
    const child = join(root, name);
    const childAbs = join(process.cwd(), child);
    if (statSync(childAbs).isDirectory()) {
      collectFiles(child, acc);
    } else {
      acc.push(childAbs);
    }
  }
  return acc;
}

function headerMap(headers: readonly { key: string; value: string }[]) {
  return Object.fromEntries(headers.map((header) => [header.key, header.value]));
}

describe("site-wide security headers", () => {
  it("turns off X-Powered-By", () => {
    expect(nextConfig.poweredByHeader).toBe(false);
  });

  it("applies the audited headers to every route via /:path*", async () => {
    const rules = ((await nextConfig.headers?.()) ?? []) as HeaderRule[];
    const global = rules.find(
      (rule) => rule.source === GLOBAL_SECURITY_HEADERS_SOURCE,
    );

    expect(GLOBAL_SECURITY_HEADERS_SOURCE).toBe("/:path*");
    expect(global?.headers).toEqual([...SECURITY_HEADERS]);

    const values = headerMap(global?.headers ?? []);
    expect(values["X-Content-Type-Options"]).toBe("nosniff");
    expect(values["X-Frame-Options"]).toBe("DENY");
    expect(values["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(values["Permissions-Policy"]).toBe(
      "camera=(), microphone=(), geolocation=()",
    );
    expect(values["Cross-Origin-Opener-Policy"]).toBe("same-origin");
    expect(values["Content-Security-Policy-Report-Only"]).toBe(
      CONTENT_SECURITY_POLICY_REPORT_ONLY_VALUE,
    );
    expect(values["Content-Security-Policy"]).toBeUndefined();
  });

  it("keeps CSP Report-Only locked to loaded origins plus the open Turnstile PR", () => {
    const policy = CONTENT_SECURITY_POLICY_REPORT_ONLY_VALUE;
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("base-uri 'self'");
    expect(policy).toContain("https://www.googletagmanager.com");
    expect(policy).toContain("https://va.vercel-scripts.com");
    expect(policy).toContain("https://js.adsrvr.org");
    expect(policy).toContain("https://challenges.cloudflare.com");
    expect(policy).toContain("https://*.adsrvr.org");
    expect(policy).not.toContain("iframe.mediadelivery.net");
    expect(policy).not.toContain("b-cdn.net");
    expect(policy).not.toContain("onb1-demo.vercel.app");
    expect(policy).not.toContain("vapi.ai");
  });

  it("does not copy security headers onto robots or content-type rules", async () => {
    const rules = ((await nextConfig.headers?.()) ?? []) as HeaderRule[];
    const specific = rules.filter(
      (rule) => rule.source !== GLOBAL_SECURITY_HEADERS_SOURCE,
    );

    for (const rule of specific) {
      expect(
        rule.headers.map((header) => header.key),
        rule.source,
      ).not.toContain("Content-Security-Policy-Report-Only");
      expect(rule.headers.map((header) => header.key), rule.source).not.toContain(
        "X-Frame-Options",
      );
    }
  });

  it("keeps Access-Control-Allow-Origin * only on the public llms feeds", async () => {
    const rules = ((await nextConfig.headers?.()) ?? []) as HeaderRule[];
    const allowed = new Set(["/llms.txt", "/llms-full.txt"]);
    const starred = rules.filter((rule) =>
      rule.headers.some(
        (header) =>
          header.key === "Access-Control-Allow-Origin" && header.value === "*",
      ),
    );

    expect(starred.map((rule) => rule.source).sort()).toEqual(
      [...allowed].sort(),
    );

    const roots = ["vercel.json", "src/middleware.ts", "src/app/api", "public/_headers"];
    const files = roots.flatMap((root) => collectFiles(root));
    expect(existsSync(join(process.cwd(), "public/_headers"))).toBe(false);
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      expect(text, relative(process.cwd(), file)).not.toMatch(
        /Access-Control-Allow-Origin\s*:\s*\*/i,
      );
    }
  });
});
