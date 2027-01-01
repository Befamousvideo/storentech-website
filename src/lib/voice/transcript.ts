import type { TranscriptEvent, VoiceRole } from "@/lib/voice/types";

export type VoiceBubble = {
  id: string;
  role: VoiceRole;
  text: string;
  isFinal: boolean;
};

function nextId(role: VoiceRole, index: number) {
  return `${role}-${index}`;
}

/**
 * Merge a partial or final transcript event into the same chat-thread bubbles.
 * Partials replace the open bubble for that role; finals freeze it.
 */
export function mergeTranscript(
  bubbles: readonly VoiceBubble[],
  event: TranscriptEvent,
): VoiceBubble[] {
  const text = event.text.replace(/\u0000/g, "").trim();
  if (!text) return [...bubbles];
  const last = bubbles[bubbles.length - 1];
  if (last && last.role === event.role && !last.isFinal) {
    const next = [...bubbles];
    next[next.length - 1] = {
      ...last,
      text,
      isFinal: event.isFinal,
    };
    return next;
  }
  return [
    ...bubbles,
    {
      id: nextId(event.role, bubbles.length),
      role: event.role,
      text,
      isFinal: event.isFinal,
    },
  ];
}

/** Pair consecutive user/assistant finals for storage as one question+answer turn. */
export function pairFinalTurns(bubbles: readonly VoiceBubble[]) {
  const pairs: Array<{ question: string; answer: string }> = [];
  let pendingUser = "";
  for (const bubble of bubbles) {
    if (!bubble.isFinal) continue;
    if (bubble.role === "user") {
      if (pendingUser && !pairs.length) {
        // keep the latest unfinished user line
      }
      pendingUser = bubble.text;
      continue;
    }
    if (pendingUser) {
      pairs.push({ question: pendingUser, answer: bubble.text });
      pendingUser = "";
    }
  }
  return { pairs, pendingUser };
}
