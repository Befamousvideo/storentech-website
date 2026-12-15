import { parseChatClientContext, type ChatClientContext } from "@/lib/chat/session-context";
import {
  CHAT_SESSION_STORAGE_KEY,
  isChatSessionId,
} from "@/lib/chat/session-id";

function readParam(params: URLSearchParams, key: string) {
  return params.get(key)?.trim() || null;
}

export function getOrCreateVisitorSessionId() {
  try {
    const existing = sessionStorage.getItem(CHAT_SESSION_STORAGE_KEY);
    if (existing && isChatSessionId(existing)) return existing;
    const id = crypto.randomUUID();
    sessionStorage.setItem(CHAT_SESSION_STORAGE_KEY, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function visitorChatContext(): ChatClientContext {
  if (typeof window === "undefined") {
    return parseChatClientContext({});
  }
  const params = new URLSearchParams(window.location.search);
  return {
    sessionId: getOrCreateVisitorSessionId(),
    pagePath: window.location.pathname.slice(0, 200),
    referrer: document.referrer.slice(0, 500) || null,
    utmSource: readParam(params, "utm_source"),
    utmMedium: readParam(params, "utm_medium"),
    utmCampaign: readParam(params, "utm_campaign"),
    utmTerm: readParam(params, "utm_term"),
    utmContent: readParam(params, "utm_content"),
  };
}

export function logBookACallClick(sessionId: string | null, pagePath: string | null) {
  if (!sessionId) return;
  void fetch("/api/chat/event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId,
      eventType: "book_a_call_click",
      pagePath,
    }),
    keepalive: true,
  }).catch(() => {});
}
