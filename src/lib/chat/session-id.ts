export const CHAT_SESSION_STORAGE_KEY = "storentech-chat-session";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isChatSessionId(value: string) {
  return UUID_RE.test(value);
}

export function parseChatSessionId(value: unknown) {
  if (typeof value !== "string") return null;
  const id = value.trim();
  return isChatSessionId(id) ? id : null;
}
