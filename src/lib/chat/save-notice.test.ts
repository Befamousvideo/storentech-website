import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { leftoverFree } from "@/lib/leftover-free";
import {
  CHAT_SAVE_NOTICE,
  CHAT_SAVE_NOTICE_LINK_LABEL,
} from "@/lib/chat/save-notice";

describe("chat save notice", () => {
  it("discloses AI, third-party processing, and a privacy link, and does not say free", () => {
    expect(CHAT_SAVE_NOTICE).toMatch(/AI assistant/);
    expect(CHAT_SAVE_NOTICE).toMatch(/service providers/i);
    expect(CHAT_SAVE_NOTICE).toMatch(/sensitive/i);
    expect(CHAT_SAVE_NOTICE).toMatch(/By continuing/i);
    expect(CHAT_SAVE_NOTICE_LINK_LABEL).toBe("Privacy Policy");
    expect(leftoverFree(CHAT_SAVE_NOTICE)).toBeNull();
    const source = readFileSync(
      join(process.cwd(), "src/lib/chat/save-notice.ts"),
      "utf8",
    );
    expect(source).not.toMatch(/LEGAL REVIEW/);
    const widget = readFileSync(
      join(process.cwd(), "src/components/FaqHelper.tsx"),
      "utf8",
    );
    expect(widget).toMatch(/href="\/privacy"/);
    expect(widget).toMatch(/CHAT_SAVE_NOTICE/);
  });
});
