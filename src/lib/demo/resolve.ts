import {
  DEMO_TTL_DAYS,
  type DemoProspect,
  getDemoProspect,
} from "@/lib/demo/prospects";

export type DemoResolution =
  | { kind: "live"; prospect: DemoProspect }
  | { kind: "ended"; prospect: DemoProspect }
  | { kind: "unknown" };

function parseDay(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (!year || !month || !day) return null;
  return new Date(Date.UTC(year, month - 1, day));
}

export function prospectExpiresAt(prospect: DemoProspect) {
  if (prospect.expiresAt) {
    return parseDay(prospect.expiresAt) ?? new Date(prospect.expiresAt);
  }
  const created = parseDay(prospect.createdAt) ?? new Date(prospect.createdAt);
  return new Date(
    created.getTime() + DEMO_TTL_DAYS * 24 * 60 * 60 * 1000,
  );
}

export function isDemoExpired(prospect: DemoProspect, now = new Date()) {
  return now.getTime() >= prospectExpiresAt(prospect).getTime();
}

type DemoEnv = Record<string, string | undefined>;

export function demoPagesDisabled(env: DemoEnv = process.env) {
  return env.DEMO_PAGES_DISABLED === "true";
}

export function demoStatus(
  prospect: DemoProspect,
  now = new Date(),
  env: DemoEnv = process.env,
): "live" | "ended" {
  if (demoPagesDisabled(env) || !prospect.active || isDemoExpired(prospect, now)) {
    return "ended";
  }
  return "live";
}

export function resolveDemoProspect(
  slug: string,
  now = new Date(),
  env: DemoEnv = process.env,
): DemoResolution {
  const prospect = getDemoProspect(slug);
  if (!prospect) return { kind: "unknown" };
  const status = demoStatus(prospect, now, env);
  return { kind: status, prospect };
}
