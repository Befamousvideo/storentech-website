export const FAQ_CHAT_DISCLAIMER =
  "Reviewed website facts only. Not live generative AI. Cannot book appointments or take payments.";

export const AI_CHAT_DISCLAIMER =
  "Grounded on reviewed StorenTech website facts. Cannot book appointments or take payments. If it is unknown, it stays unknown.";

export type ChatDisclaimerMode = "faq" | "ai" | undefined | null;

export function chatDisclaimer(mode: ChatDisclaimerMode) {
  return mode === "ai" ? AI_CHAT_DISCLAIMER : FAQ_CHAT_DISCLAIMER;
}
