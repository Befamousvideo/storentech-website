type HistoryTurn = {
  role: "user" | "assistant";
  content: string;
};

/** Last N messages sent to the model. Keeps TTFT down while retaining context. */
export const CHAT_HISTORY_MAX_MESSAGES = 8;
export const CHAT_HISTORY_MAX_CHARS = 2400;

export function trimConversationHistory<T extends HistoryTurn>(messages: T[]): T[] {
  if (messages.length === 0) return [];
  const latest = messages[messages.length - 1]!;
  const prior = messages.slice(0, -1);
  const kept: T[] = [];
  let chars = latest.content.length;
  for (let i = prior.length - 1; i >= 0; i -= 1) {
    const row = prior[i]!;
    if (kept.length >= CHAT_HISTORY_MAX_MESSAGES - 1) break;
    if (chars + row.content.length > CHAT_HISTORY_MAX_CHARS) break;
    kept.push(row);
    chars += row.content.length;
  }
  kept.reverse();
  return [...kept, latest];
}
