import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { leftoverFree } from "@/lib/leftover-free";
import { CHAT_SAVE_NOTICE } from "@/lib/chat/save-notice";

describe("chat save notice", () => {
  it("is sentence case, not a link, and does not say free", () => {
    expect(CHAT_SAVE_NOTICE).toBe("Chats are saved to improve service.");
    expect(CHAT_SAVE_NOTICE).toMatch(/^[A-Z]/);
    expect(CHAT_SAVE_NOTICE).not.toMatch(/[A-Z]{2,}/);
    expect(CHAT_SAVE_NOTICE).not.toMatch(/https?:\/\//);
    expect(leftoverFree(CHAT_SAVE_NOTICE)).toBeNull();
    const source = readFileSync(
      join(process.cwd(), "src/lib/chat/save-notice.ts"),
      "utf8",
    );
    expect(source).toMatch(/LEGAL REVIEW/);
  });
});
