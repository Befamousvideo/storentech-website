import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { metadata as lawMetadata } from "@/app/law/page";
import sitemap from "@/app/sitemap";
import { LAW_ROOT_INDEX } from "@/lib/ad-landing-lead";
import { site } from "@/lib/site";

const NOINDEX_PREFIXES = [
  "/for",
  "/pay",
  "/redo",
  "/ceo",
  "/cfo",
  "/ops",
  "/api",
] as const;

function sitemapPaths() {
  return sitemap().map((entry) => {
    const pathname = new URL(entry.url).pathname;
    return pathname === "/" ? "/" : pathname.replace(/\/$/, "");
  });
}

function robotsIndex(
  robots: typeof lawMetadata.robots,
): boolean | undefined {
  if (!robots || typeof robots === "string") return undefined;
  return robots.index;
}

describe("sitemap", () => {
  it("does not list noindex pages", () => {
    const paths = sitemapPaths();
    const lawIndexed = robotsIndex(lawMetadata.robots) === true;

    expect(LAW_ROOT_INDEX.includeInSitemap).toBe(LAW_ROOT_INDEX.robots.index);
    expect(LAW_ROOT_INDEX.includeInSitemap).toBe(lawIndexed);
    expect(paths.includes("/law")).toBe(LAW_ROOT_INDEX.includeInSitemap);
    expect(
      readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8"),
    ).toContain("LAW_ROOT_INDEX.includeInSitemap");

    for (const path of paths) {
      for (const prefix of NOINDEX_PREFIXES) {
        expect(
          path === prefix || path.startsWith(`${prefix}/`),
          `${path} is not noindex ${prefix}`,
        ).toBe(false);
      }
      expect(/^\/law\/.+/.test(path), `${path} is not a nested /law page`).toBe(
        false,
      );
      expect(
        /^\/contractors\/.+/.test(path),
        `${path} is not a nested /contractors page`,
      ).toBe(false);
    }

    for (const entry of sitemap()) {
      expect(
        entry.url === site.url || entry.url.startsWith(`${site.url}/`),
      ).toBe(true);
    }
  });
});
