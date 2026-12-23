import { describe, expect, it } from "vitest";
import {
  demoPlayStorageKey,
  recordVisitorPlay,
  remainingVisitorPlays,
} from "@/lib/demo/visitor-limit";

function memoryStorage(initial: Record<string, string> = {}) {
  const store = { ...initial };
  return {
    getItem(key: string) {
      return store[key] ?? null;
    },
    setItem(key: string, value: string) {
      store[key] = value;
    },
    dump: store,
  };
}

describe("demo visitor daily cap", () => {
  it("allows three plays per slug per UTC day in localStorage", () => {
    const storage = memoryStorage();
    const now = new Date("2026-12-23T18:00:00Z");
    expect(remainingVisitorPlays("connected-heating", storage, now)).toBe(3);
    expect(recordVisitorPlay("connected-heating", storage, now).allowed).toBe(true);
    expect(recordVisitorPlay("connected-heating", storage, now).allowed).toBe(true);
    expect(recordVisitorPlay("connected-heating", storage, now).remaining).toBe(0);
    expect(recordVisitorPlay("connected-heating", storage, now)).toEqual({
      remaining: 0,
      allowed: false,
    });
    expect(storage.dump[demoPlayStorageKey("connected-heating")]).toContain(
      "2026-12-23",
    );
  });

  it("resets on the next UTC day", () => {
    const storage = memoryStorage({
      [demoPlayStorageKey("connected-heating")]: JSON.stringify({
        date: "2026-12-22",
        count: 3,
      }),
    });
    const nextDay = new Date("2026-12-23T00:00:00Z");
    expect(remainingVisitorPlays("connected-heating", storage, nextDay)).toBe(3);
    expect(recordVisitorPlay("connected-heating", storage, nextDay).allowed).toBe(
      true,
    );
  });
});
