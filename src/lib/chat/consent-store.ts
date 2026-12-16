import { getSql } from "@/lib/db";
import { parseChatSessionId } from "@/lib/chat/session-id";
import {
  CALLBACK_CONSENT_TEXT_VERSION,
  callbackConsentSnapshot,
} from "@/lib/chat/consent-text";

export type ConsentRecordInput = {
  sessionId: string | null;
  phone: string;
  email: string;
  consentCallsTexts: boolean;
  pagePath?: string;
  source?: string;
  ip?: string;
  userAgent?: string;
};

export type StoredConsent = {
  consentAt: string;
  consentTextVersion: string;
  consentCallsTexts: boolean;
  consentText: string;
};

export function buildConsentRecord(
  consentCallsTexts: boolean,
  at = new Date(),
): StoredConsent {
  const snapshot = callbackConsentSnapshot();
  return {
    consentAt: at.toISOString(),
    consentTextVersion: snapshot.version,
    consentCallsTexts,
    consentText: snapshot.text,
  };
}

/** Stored outside the 12-month chat purge. Do not cascade from chat_sessions. */
export async function storeCallbackConsent(input: ConsentRecordInput) {
  const sql = getSql();
  if (!sql) return { stored: false as const, reason: "no_database" };
  const snapshot = callbackConsentSnapshot();
  const sessionId = parseChatSessionId(input.sessionId);
  try {
    await sql.query(
      `INSERT INTO callback_consents (
         session_id, phone, email, consent_calls_texts,
         consent_text_version, consent_text, page_path, source, ip, user_agent
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        sessionId,
        input.phone,
        input.email,
        input.consentCallsTexts,
        snapshot.version,
        snapshot.text,
        input.pagePath ?? null,
        input.source ?? "ask_a_question_callback",
        input.ip ?? null,
        input.userAgent ?? null,
      ],
    );
    return { stored: true as const, version: CALLBACK_CONSENT_TEXT_VERSION };
  } catch {
    return { stored: false as const, reason: "query_fail" };
  }
}
