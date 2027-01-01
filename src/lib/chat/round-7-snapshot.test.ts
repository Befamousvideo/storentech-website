import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { WARM_WELCOMES } from "@/lib/chat/discovery";
import { collectChatSampleReplies } from "@/lib/chat/sample-harness";
import {
  ACCOUNTING_TOOLS_CLOSE_BODY,
  HOW_MUCH_COST_BODY,
  VOICE_43_BODY,
} from "@/lib/chat/scripted-replies";
import { filterDisplayedVoiceTranscript } from "@/lib/voice-chat/filter";

const ROUND_7_WELCOMES = [
  "Glad you reached out.",
  "Thanks for writing in.",
  "Good to hear from you.",
  "Happy you found us.",
  "Appreciate you getting in.",
  "Nice to hear from you.",
  "Thanks for stopping by.",
  "Welcome, thanks for writing.",
  "Good you reached out.",
  "Thanks for getting in.",
  "Happy to hear from you.",
  "Appreciate the note today.",
  "Thanks for reaching out.",
  "Glad you wrote in.",
  "Good you found us.",
  "Happy you wrote in.",
  "Thanks for coming by.",
  "Glad this came in.",
  "Appreciate you writing in.",
  "Nice you reached out.",
  "Thanks for dropping in.",
  "Glad you got in.",
  "Welcome, and thanks for writing.",
  "Good to see you here.",
  "Glad you stopped by.",
  "Happy to help.",
  "Great question.",
] as const;

/**
 * Keys that still reach the model (hermetic mock). Every other playbook key
 * must stay on the canned ladder/discovery/identity path so intercept drift
 * fails CI instead of being hidden by the mock.
 */
const MODEL_PATH_KEYS = new Set<string>([]);

const ACCOUNTING_DOCUMENTS_FOLLOWUP =
  "Chasing documents is a common crunch for firms your size. What do you use for client documents and practice management?";
const VOICE_43_QUESTION =
  "We're a dental office with 2 locations, and also how do I get started?";

function stripWelcome(text: string) {
  const welcomes = [...new Set([...WARM_WELCOMES, ...ROUND_7_WELCOMES])].sort(
    (a, b) => b.length - a.length,
  );
  let next = text.trim();
  let changed = true;
  while (changed) {
    changed = false;
    for (const line of welcomes) {
      if (next.startsWith(line)) {
        next = next.slice(line.length).trim();
        changed = true;
        break;
      }
      const embedded = ` ${line}`;
      if (next.includes(embedded)) {
        next = next.replace(embedded, " ").replace(/\s+/g, " ").trim();
        changed = true;
        break;
      }
    }
  }
  return next;
}

describe("round-10 chat:sample regression", () => {
  it("locks 3896ea1 replies plus the 13c and E1 copy fixes", async () => {
    const snapshot = JSON.parse(
      readFileSync(join(process.cwd(), "src/lib/chat/fixtures/round-7-chat-replies.json"), "utf8"),
    ) as { sha: string; rows: Array<{ key: string; question: string; reply: string }> };
    expect(snapshot.sha).toBe("3896ea1");
    const current = await collectChatSampleReplies();
    const currentByKey = new Map(current.map((row) => [row.key, row]));
    const mismatches: string[] = [];
    for (const prior of snapshot.rows) {
      const now = currentByKey.get(prior.key);
      if (!now) {
        mismatches.push(`${prior.key}: missing in current harness`);
        continue;
      }
      const left = stripWelcome(prior.reply);
      const right = stripWelcome(now.reply);
      if (left !== right) {
        mismatches.push(`${prior.key}:\n  lock: ${left}\n  now: ${right}`);
      }
    }
    expect(mismatches).toEqual([]);
    expect(stripWelcome(currentByKey.get("35b")?.reply ?? "")).toBe(ACCOUNTING_DOCUMENTS_FOLLOWUP);
    expect(stripWelcome(currentByKey.get("35c")?.reply ?? "").startsWith(ACCOUNTING_TOOLS_CLOSE_BODY)).toBe(
      true,
    );
    expect(stripWelcome(currentByKey.get("C9.1")?.reply ?? "").startsWith(HOW_MUCH_COST_BODY)).toBe(true);
    expect(currentByKey.get("C9.1")?.usedModel).toBe(false);
    expect(
      filterDisplayedVoiceTranscript(
        "For your dental office, are missed calls or unscheduled treatments a bigger challenge?",
        VOICE_43_QUESTION,
      ),
    ).toBe(VOICE_43_BODY);
    const leaks = current.filter((row) => /on the record/i.test(row.reply));
    expect(leaks.map((row) => row.key)).toEqual([]);
    expect(current.filter((row) => row.usedModel && !MODEL_PATH_KEYS.has(row.key)).map((row) => row.key)).toEqual(
      [],
    );
    expect(
      [...MODEL_PATH_KEYS].filter((key) => currentByKey.get(key) && !currentByKey.get(key)?.usedModel),
    ).toEqual([]);
  });
});
