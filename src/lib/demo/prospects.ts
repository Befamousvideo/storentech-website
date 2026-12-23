export const DEMO_TTL_DAYS = 90;
export const DEMO_MAX_DURATION_SECONDS = 210;
export const DEMO_VISITOR_DAILY_CAP = 3;
export const DEMO_BOOK_CALL_HREF =
  "https://calendar.app.google/7KkoctujrZtnzhjU7" as const;
export const DEMO_BOOK_CALL_LABEL = "Book a call" as const;

export type DemoVertical = "hvac";

export type DemoProspect = {
  slug: string;
  company: string;
  vertical: DemoVertical;
  createdAt: string;
  active: boolean;
  /** ISO date. When omitted, expiry is createdAt plus DEMO_TTL_DAYS. */
  expiresAt?: string;
};

/**
 * Postcard voice demos. One row per prospect.
 *
 * Take a page down: set `active: false` on that row, or set
 * DEMO_PAGES_DISABLED=true to end every demo.
 */
export const demoProspects: DemoProspect[] = [
  {
    slug: "connected-heating",
    company: "Connected Heating",
    vertical: "hvac",
    createdAt: "2026-12-23",
    active: true,
  },
];

export const demoProspectSlugs = demoProspects.map((row) => row.slug);

export function getDemoProspect(slug: string) {
  return demoProspects.find((row) => row.slug === slug);
}

export function demoPagePath(slug: string) {
  return `/for/${slug}`;
}

export function assistantIdEnvName(vertical: DemoVertical) {
  return `DEMO_VAPI_ASSISTANT_ID_${vertical.toUpperCase()}` as const;
}

export type DemoVoiceCredentials = {
  available: boolean;
  publicKey: string | null;
  assistantId: string | null;
  maxDurationSeconds: typeof DEMO_MAX_DURATION_SECONDS;
};
