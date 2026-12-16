import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage from "@/app/privacy/page";
import { ChatCallbackForm } from "@/components/ChatCallbackForm";
import { VOICE_COPY } from "@/lib/voice-chat/copy";
import {
  ALLOWED_PRIVACY_BRACKETS,
  PRIVACY_EMAIL,
  PUBLISH_DATE,
  RETENTION_PERIOD,
} from "@/lib/privacy-placeholders";

function disallowedPlaceholders(text: string) {
  const hits: string[] = [];
  if (/\bTBD\b/.test(text)) hits.push("TBD");
  const withoutLinks = text
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  const brackets = withoutLinks.match(/\[[^\]\n]{1,200}\]/g) ?? [];
  for (const bracket of brackets) {
    if ((ALLOWED_PRIVACY_BRACKETS as readonly string[]).includes(bracket)) continue;
    hits.push(bracket);
  }
  return hits;
}

describe("privacy placeholders", () => {
  it("uses the filled retention and email values and only the allowed remaining brackets", () => {
    expect(RETENTION_PERIOD).toBe("12 months");
    expect(PRIVACY_EMAIL).toBe("vincent@storentech.com");
    expect(PUBLISH_DATE).toBe("[MONTH D, 2026 — set on merge day]");

    const { container: privacy } = render(<PrivacyPage />);
    const { container: form } = render(
      <ChatCallbackForm
        conversationSummary="Visitor: hello"
        sessionId={null}
        onConfirmed={() => {}}
      />,
    );
    const llms = readFileSync(join(process.cwd(), "public/llms-full.txt"), "utf8");
    const privacySection =
      llms.split("### Privacy Policy")[1]?.split("### [")[0] ?? llms;
    const surfaces = [
      ["privacy", privacy.textContent ?? ""],
      ["callback", form.textContent ?? ""],
      ["voice", VOICE_COPY.explainerBody],
      ["llms-privacy", privacySection],
    ] as const;
    expect(llms).not.toMatch(/\bTBD\b/);
    expect(privacy.textContent ?? "").not.toMatch(/we do not keep audio recordings/i);
    expect(privacy.textContent ?? "").toMatch(/set not to record audio/i);
    expect(privacy.textContent ?? "").toMatch(/business mailbox/i);
    expect(VOICE_COPY.explainerBody).not.toMatch(/we do not keep audio recordings/i);
    expect(VOICE_COPY.explainerBody).toMatch(/set not to record audio/i);
    for (const [label, text] of surfaces) {
      expect(disallowedPlaceholders(text), label).toEqual([]);
    }
  });
});
