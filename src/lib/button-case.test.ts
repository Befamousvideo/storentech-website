import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const STYLE_FILES = [
  "src/app/globals.css",
  "src/components/FaqHelper.module.css",
] as const;

const BUTTON_SELECTOR =
  /(^|[\s,#.[>+~])(\.btn\b|\.btn-solid\b|\.btn-gold\b|\.header-law-cta\b|\.header-law-cta-drawer\b|\.law-cta\b|\.launcher\b|\.submit\b|\.ad-cookie-notice-dismiss\b|\.mobile-actions\b|button\b)/i;

function cssRules(css: string) {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const rules: { selector: string; body: string }[] = [];
  const pattern = /([^{}]+)\{([^{}]*)\}/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(stripped))) {
    rules.push({ selector: match[1].trim(), body: match[2] });
  }
  return rules;
}

describe("button and CTA styles", () => {
  it("do not use text-transform: uppercase or capitalize", () => {
    for (const file of STYLE_FILES) {
      const css = readFileSync(join(process.cwd(), file), "utf8");
      for (const rule of cssRules(css)) {
        if (!BUTTON_SELECTOR.test(rule.selector)) continue;
        expect(
          rule.body,
          `${file} ${rule.selector}`,
        ).not.toMatch(/text-transform:\s*(uppercase|capitalize)/i);
      }
    }
  });
});
