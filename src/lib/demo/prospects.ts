import { BOOKING_CTA_HREF } from "@/lib/site";

export const DEMO_TTL_DAYS = 90;
export const DEMO_MAX_DURATION_SECONDS = 210;
export const DEMO_VISITOR_DAILY_CAP = 3;
export const DEMO_BOOK_CALL_HREF = BOOKING_CTA_HREF;
export const DEMO_BOOK_CALL_LABEL = "Book a call" as const;
export const DEMO_INTERVIEW_HREF =
  "https://onb1-demo.vercel.app/i/storentech" as const;
export const DEMO_RECEPTIONIST_NAME = "Sarah" as const;

export type DemoVertical = "hvac";

/** One primary CTA is shown. Default is book. */
export type DemoCtaKind = "book" | "callback" | "form" | "interview";

/**
 * Fourth services slot. Default is missed-call text-back (Mary v2 card 4).
 * Flip to "hidden" or "placeholder" on the prospect row.
 */
export type DemoSlot4 = "hidden" | "placeholder" | "missed-call-textback";

export type DemoProspect = {
  slug: string;
  company: string;
  city: string;
  trade: string;
  demoPromptExample: string;
  vertical: DemoVertical;
  createdAt: string;
  active: boolean;
  /** ISO date. When omitted, expiry is createdAt plus DEMO_TTL_DAYS. */
  expiresAt?: string;
  /** Primary CTA. Default: "book". */
  cta?: DemoCtaKind;
  /** Offer block. Default: false. Do not render until Mary revises copy. */
  showOffer?: boolean;
  /** Fourth services slot. Default: "missed-call-textback". */
  slot4?: DemoSlot4;
  /** Optional "Message Vincent" text link. Default: false. */
  showMessageVincent?: boolean;
  /** Book a call URL. Default: DEMO_BOOK_CALL_HREF. */
  bookCallHref?: string;
  /**
   * Optional hero subhead override. When omitted, the template subhead is used
   * ("how your calls get answered"). Mary's Connected Heating example adds
   * "residential and commercial HVAC". Do not set this until Mary confirms.
   */
  heroSubhead?: string;
};

/**
 * Postcard voice demos. One row per prospect.
 *
 * Take a page down: set `active: false` on that row, or set
 * DEMO_PAGES_DISABLED=true to end every demo.
 *
 * One-line switches on this row:
 * - `slot4: "hidden"` or `"placeholder"` (default is missed-call text-back)
 * - `showOffer: true` (keep false until revised offer copy)
 * - `showMessageVincent: true`
 * - `bookCallHref: "..."` (default is the site Book a call URL)
 */
export const demoProspects: DemoProspect[] = [
  {
    slug: "connected-heating",
    company: "Connected Heating and Air Conditioning",
    city: "Tustin",
    trade: "HVAC",
    demoPromptExample:
      "My air conditioner is blowing warm air in Tustin. Can a technician come out tomorrow morning?",
    vertical: "hvac",
    createdAt: "2026-12-23",
    active: true,
    cta: "book",
    showOffer: false,
    slot4: "missed-call-textback",
    showMessageVincent: false,
  },
];

export const demoProspectSlugs = demoProspects.map((row) => row.slug);

export function getDemoProspect(slug: string) {
  return demoProspects.find((row) => row.slug === slug);
}

export function demoPagePath(slug: string) {
  return `/for/${slug}`;
}

export function isDemoProspectPath(pathname: string) {
  if (!pathname.startsWith("/for/")) return false;
  const slug = pathname.slice("/for/".length).split("/")[0] ?? "";
  return Boolean(slug && getDemoProspect(slug));
}

export function assistantIdEnvName(vertical: DemoVertical) {
  return `DEMO_VAPI_ASSISTANT_ID_${vertical.toUpperCase()}` as const;
}

export function demoBookCallHref(prospect: DemoProspect) {
  return prospect.bookCallHref ?? DEMO_BOOK_CALL_HREF;
}

export type DemoVoiceCredentials = {
  available: boolean;
  publicKey: string | null;
  assistantId: string | null;
  maxDurationSeconds: typeof DEMO_MAX_DURATION_SECONDS;
};
