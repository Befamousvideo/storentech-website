import { demoShowOffer } from "@/lib/demo/blocks";
import type { DemoProspect } from "@/lib/demo/prospects";

/** Offer stays off until Mary revises copy. Do not render draft terms. */
export function DemoOffer({ prospect }: { prospect: DemoProspect }) {
  if (!demoShowOffer(prospect)) return null;
  return null;
}
