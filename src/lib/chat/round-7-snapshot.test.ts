import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { WARM_WELCOMES } from "@/lib/chat/discovery";
import { collectChatSampleReplies } from "@/lib/chat/sample-harness";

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
 * Intentional diffs vs the locked replies: Fair-to-ask (#46) and the
 * round-8 calendar exception (#26). Round 10 copy is in the fixture.
 */
const EXEMPT = new Set(["26", "46"]);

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

describe("round-7 chat:sample regression", () => {
  it("locks fae5937 replies plus the round-10 copy fixes", async () => {
    const snapshot = JSON.parse(
      readFileSync(join(process.cwd(), "src/lib/chat/fixtures/round-7-chat-replies.json"), "utf8"),
    ) as { sha: string; rows: Array<{ key: string; question: string; reply: string }> };
    expect(snapshot.sha).toMatch(/fae5937|f6ed12e/);
    const current = await collectChatSampleReplies();
    const currentByKey = new Map(current.map((row) => [row.key, row]));
    const mismatches: string[] = [];
    for (const prior of snapshot.rows) {
      if (EXEMPT.has(prior.key)) continue;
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
    const leaks = current.filter((row) => /on the record/i.test(row.reply));
    expect(leaks.map((row) => row.key)).toEqual([]);
  });
});
