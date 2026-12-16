import { isChatSessionId } from "@/lib/chat/session-id";
import { VOICE_VISITOR_STORAGE_KEY } from "@/lib/voice-chat/config";

export function getOrCreateVoiceVisitorId() {
  if (typeof window === "undefined") return crypto.randomUUID();
  try {
    const existing = localStorage.getItem(VOICE_VISITOR_STORAGE_KEY);
    if (existing && isChatSessionId(existing)) return existing;
    const id = crypto.randomUUID();
    localStorage.setItem(VOICE_VISITOR_STORAGE_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function formatTextChatSoFar(
  turns: ReadonlyArray<{ role: "user" | "helper"; text: string; pending?: boolean }>,
) {
  return turns
    .filter((turn) => !turn.pending && turn.text.trim())
    .map((turn) => `${turn.role === "user" ? "Visitor" : "Assistant"}: ${turn.text}`)
    .join("\n")
    .slice(0, 4000);
}
