import { describe, expect, it } from "vitest";
import {
  CALLBACK_CONSENT_LABEL,
  CALLBACK_CONSENT_PLACEHOLDER_VERSION,
  CALLBACK_CONSENT_TEXT_VERSION,
  callbackConsentShownText,
  callbackConsentSnapshot,
} from "@/lib/chat/consent-text";
import {
  LEGAL_ENTITY_ADDRESS,
  LEGAL_ENTITY_NAME,
} from "@/lib/privacy-placeholders";

describe("callback consent text", () => {
  it("stores the consent text visitors see, omitting unfilled seller identity", () => {
    const snapshot = callbackConsentSnapshot();
    expect(snapshot.text).toBe(callbackConsentShownText());
    expect(snapshot.text).toContain(CALLBACK_CONSENT_LABEL);
    expect(snapshot.text).not.toMatch(/\[[^\]]+\]/);
    const filled =
      !LEGAL_ENTITY_NAME.includes("[") && !LEGAL_ENTITY_ADDRESS.includes("[");
    if (filled) {
      expect(snapshot.text).toContain(LEGAL_ENTITY_NAME);
      expect(snapshot.text).toContain(LEGAL_ENTITY_ADDRESS);
      expect(snapshot.text).toMatch(/Seller:/);
    } else {
      expect(snapshot.text).not.toMatch(/Seller:/);
    }
  });

  it("requires a version bump when seller placeholders are filled", () => {
    const filled =
      !LEGAL_ENTITY_NAME.includes("[") && !LEGAL_ENTITY_ADDRESS.includes("[");
    if (filled) {
      expect(CALLBACK_CONSENT_TEXT_VERSION).not.toBe(
        CALLBACK_CONSENT_PLACEHOLDER_VERSION,
      );
    } else {
      expect(CALLBACK_CONSENT_TEXT_VERSION).toBe(
        CALLBACK_CONSENT_PLACEHOLDER_VERSION,
      );
    }
  });
});
