type Bucket = number[];

const buckets = new Map<string, Bucket>();

export const FREE_MAP_RATE_LIMIT = {
  windowMs: 10 * 60 * 1000,
  max: 5,
} as const;

export function resetRateLimit() {
  buckets.clear();
}

function recentHits(key: string, windowMs: number, now: number) {
  const recent = (buckets.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
  buckets.set(key, recent);
  return recent;
}

export function peekRateLimit(
  key: string,
  windowMs: number = FREE_MAP_RATE_LIMIT.windowMs,
  max: number = FREE_MAP_RATE_LIMIT.max,
) {
  const now = Date.now();
  const recent = recentHits(key, windowMs, now);
  if (recent.length >= max) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((recent[0] + windowMs - now) / 1000),
    );
    return { ok: false as const, retryAfterSec };
  }
  return { ok: true as const };
}

export function checkRateLimit(
  key: string,
  windowMs: number = FREE_MAP_RATE_LIMIT.windowMs,
  max: number = FREE_MAP_RATE_LIMIT.max,
) {
  const peeked = peekRateLimit(key, windowMs, max);
  if (!peeked.ok) return peeked;
  const now = Date.now();
  const recent = recentHits(key, windowMs, now);
  recent.push(now);
  buckets.set(key, recent);
  return { ok: true as const };
}

export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}
