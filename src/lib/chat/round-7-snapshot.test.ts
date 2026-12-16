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
] as const;

/** Cases Mary changed on purpose after f6ed12e. */
const EXEMPT = new Set([
  "1c",
  "7c",
  "13c",
  "19b",
  "19c",
  "24b",
  "24c",
  "26",
  "30c",
  "35c",
  "43",
  "46",
  "E10",
  "E11",
  "E14",
  "C4.1",
]);

function stripWelcome(text: string) {
  const welcomes = [...WARM_WELCOMES, ...ROUND_7_WELCOMES].sort(
    (a, b) => b.length - a.length,
  );
  for (const line of welcomes) {
    if (text.startsWith(line)) return text.slice(line.length).trim();
  }
  return text.trim();
}

describe("round-7 chat:sample regression", () => {
  it("matches f6ed12e replies except the listed intentional changes", async () => {
    const snapshot = JSON.parse(
      readFileSync(join(process.cwd(), "src/lib/chat/fixtures/round-7-chat-replies.json"), "utf8"),
    ) as { sha: string; rows: Array<{ key: string; question: string; reply: string }> };
    expect(snapshot.sha).toBe("f6ed12e");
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
        mismatches.push(`${prior.key}:\n  r7: ${left}\n  now: ${right}`);
      }
    }
    expect(mismatches).toEqual([]);
  });
});
