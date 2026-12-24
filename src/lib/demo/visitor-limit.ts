import { DEMO_VISITOR_DAILY_CAP } from "@/lib/demo/prospects";

export const DEMO_PLAY_STORAGE_PREFIX = "st-demo-plays";

type PlayRecord = {
  date: string;
  count: number;
};

export function demoPlayStorageKey(slug: string) {
  return `${DEMO_PLAY_STORAGE_PREFIX}:${slug}`;
}

export function utcDayKey(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

function readRecord(raw: string | null, today: string): PlayRecord {
  if (!raw) return { date: today, count: 0 };
  try {
    const parsed = JSON.parse(raw) as PlayRecord;
    if (parsed?.date === today && Number.isFinite(parsed.count)) {
      return { date: today, count: Math.max(0, Math.floor(parsed.count)) };
    }
  } catch {
    // Corrupt storage counts as a fresh day.
  }
  return { date: today, count: 0 };
}

export function remainingVisitorPlays(
  slug: string,
  storage: Pick<Storage, "getItem"> | null = typeof window === "undefined"
    ? null
    : window.localStorage,
  now = new Date(),
  cap = DEMO_VISITOR_DAILY_CAP,
) {
  if (!storage) return cap;
  try {
    const record = readRecord(storage.getItem(demoPlayStorageKey(slug)), utcDayKey(now));
    return Math.max(0, cap - record.count);
  } catch {
    return cap;
  }
}

export function recordVisitorPlay(
  slug: string,
  storage: Pick<Storage, "getItem" | "setItem"> | null = typeof window === "undefined"
    ? null
    : window.localStorage,
  now = new Date(),
  cap = DEMO_VISITOR_DAILY_CAP,
) {
  if (!storage) return { remaining: cap, allowed: true };
  const today = utcDayKey(now);
  const key = demoPlayStorageKey(slug);
  try {
    const record = readRecord(storage.getItem(key), today);
    if (record.count >= cap) {
      return { remaining: 0, allowed: false };
    }
    const next = { date: today, count: record.count + 1 };
    storage.setItem(key, JSON.stringify(next));
    return { remaining: Math.max(0, cap - next.count), allowed: true };
  } catch {
    return { remaining: cap, allowed: true };
  }
}
