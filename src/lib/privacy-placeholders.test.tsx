import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PrivacyPage from "@/app/privacy/page";
import PrivacyChoicesPage from "@/app/privacy-choices/page";
import { ChatCallbackForm } from "@/components/ChatCallbackForm";
import { VOICE_COPY } from "@/lib/voice-chat/copy";
import {
  LEGAL_ENTITY_ADDRESS,
  LEGAL_ENTITY_NAME,
  LEGAL_ENTITY_SELLER,
  PRIVACY_EMAIL,
  PUBLISH_DATE,
  RETENTION_PERIOD,
  VAPI_OPEN_FACTS,
  legalEntitySellerLine,
  visitorFacingPrivacy,
} from "@/lib/privacy-placeholders";

function leftoverBrackets(text: string) {
  const hits: string[] = [];
  if (/\bTBD\b/.test(text)) hits.push("TBD");
  const withoutLinks = text
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  const brackets = withoutLinks.match(/\[[^\]\n]{1,200}\]/g) ?? [];
  hits.push(...brackets);
  return hits;
}

describe("privacy placeholders", () => {
  it("uses the filled retention and email values and only the allowed remaining brackets", () => {
    expect(RETENTION_PERIOD).toBe("12 months");
    expect(PRIVACY_EMAIL).toBe("vincent@storentech.com");
    expect(PUBLISH_DATE).toBe("[MONTH D, 2026 — set on merge day]");
    expect(visitorFacingPrivacy(PUBLISH_DATE)).toBe("");
    expect(visitorFacingPrivacy(VAPI_OPEN_FACTS)).toBe("");

    const { container: privacy } = render(<PrivacyPage />);
    const { container: choices } = render(<PrivacyChoicesPage />);
    const { container: form } = render(
      <ChatCallbackForm
        conversationSummary="Visitor: hello"
        sessionId={null}
        onConfirmed={() => {}}
      />,
    );
    const llms = readFileSync(join(process.cwd(), "public/llms-full.txt"), "utf8");
    const surfaces = [
      ["privacy", privacy.textContent ?? ""],
      ["privacy-choices", choices.textContent ?? ""],
      ["voice", VOICE_COPY.explainerBody],
      ["llms-full", llms],
    ] as const;
    expect(llms).not.toMatch(/\bTBD\b/);
    expect(privacy.textContent ?? "").not.toMatch(/we do not keep audio recordings/i);
    expect(privacy.textContent ?? "").toMatch(/set not to record audio/i);
    expect(privacy.textContent ?? "").toMatch(/business mailbox/i);
    expect(privacy.textContent ?? "").not.toContain(VAPI_OPEN_FACTS);
    expect(VOICE_COPY.explainerBody).not.toMatch(/we do not keep audio recordings/i);
    expect(VOICE_COPY.explainerBody).toMatch(/set not to record audio/i);
    for (const [label, text] of surfaces) {
      expect(leftoverBrackets(text), label).toEqual([]);
    }
    expect(leftoverBrackets(form.textContent ?? ""), "callback-form").toEqual([]);
    expect(form.textContent ?? "").not.toMatch(/LEGAL ENTITY/);
    expect(legalEntitySellerLine()).toBe("");
    expect(LEGAL_ENTITY_SELLER).toBe(
      `${LEGAL_ENTITY_NAME}, ${LEGAL_ENTITY_ADDRESS}`,
    );
    expect(LEGAL_ENTITY_SELLER).toMatch(/\[/);
  });
});
