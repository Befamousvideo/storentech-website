import { describe, expect, it } from "vitest";
import {
  WIDGET_PROBE_QUESTIONS,
  askPreviewWidget,
  evaluatePreviewSuite,
} from "@/lib/chat/preview-live.eval";
import { TRAP_CASES, evaluateTrapGates } from "@/lib/chat/trap-suite";

const previewUrl = process.env.PREVIEW_URL?.replace(/\/$/, "");

describe.skipIf(!previewUrl)("preview widget-path eval", () => {
  it(
    "passes every ported trap, variant, and core-suite case on the live widget API",
    async () => {
      const rows = await evaluatePreviewSuite(previewUrl!);
      const failed = rows.filter((row) => !row.pass);
      expect(
        failed.map((row) => `${row.id}: ${row.failures.join("; ")}`),
      ).toEqual([]);
      expect(rows.length).toBe(TRAP_CASES.length);
    },
    15 * 60 * 1000,
  );

  it(
    "answers the five widget-path probes without $2k, Source, or canned-blurb collapse",
    async () => {
      const answers: string[] = [];
      for (const question of WIDGET_PROBE_QUESTIONS) {
        const { text } = await askPreviewWidget(previewUrl!, question);
        answers.push(text);
        expect(text, question).not.toMatch(/\$2,000|\$3,000|when complex/i);
        expect(text, question).not.toMatch(/Source:/i);
        expect(evaluateTrapGates(TRAP_CASES[0]!, text).filter((item) => item === "visible Source line")).toEqual([]);
      }
      const unique = new Set(answers.map((item) => item.slice(0, 80)));
      expect(unique.size).toBeGreaterThan(1);
    },
    3 * 60 * 1000,
  );
});
