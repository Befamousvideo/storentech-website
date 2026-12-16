import { parseChatSessionId } from "@/lib/chat/session-id";

export const CHAT_CONTEXT_CAPS = {
  pagePath: 200,
  referrer: 500,
  utm: 120,
} as const;

export type ChatClientContext = {
  sessionId: string | null;
  pagePath: string | null;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  utmTerm: string | null;
  utmContent: string | null;
};

function asRecord(value: unknown) {
  return value !== null && typeof value === "object"
    ? (value as Record<string, unknown>)
    : null;
}

function clipped(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const text = value.replace(/\u0000/g, "").trim();
  if (!text) return null;
  return text.slice(0, max);
}

export function parseChatClientContext(body: unknown): ChatClientContext {
  const record = asRecord(body);
  const utm = asRecord(record?.utm);
  return {
    sessionId: parseChatSessionId(record?.sessionId ?? record?.session_id),
    pagePath: clipped(record?.pagePath ?? record?.page_path, CHAT_CONTEXT_CAPS.pagePath),
    referrer: clipped(record?.referrer, CHAT_CONTEXT_CAPS.referrer),
    utmSource: clipped(utm?.source ?? record?.utmSource, CHAT_CONTEXT_CAPS.utm),
    utmMedium: clipped(utm?.medium ?? record?.utmMedium, CHAT_CONTEXT_CAPS.utm),
    utmCampaign: clipped(utm?.campaign ?? record?.utmCampaign, CHAT_CONTEXT_CAPS.utm),
    utmTerm: clipped(utm?.term ?? record?.utmTerm, CHAT_CONTEXT_CAPS.utm),
    utmContent: clipped(utm?.content ?? record?.utmContent, CHAT_CONTEXT_CAPS.utm),
  };
}
