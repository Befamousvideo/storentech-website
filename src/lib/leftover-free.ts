import {
  RESTAURANTS_META_PRICE,
  RESTAURANTS_PROMO_PRICE,
} from "@/lib/restaurants-copy";

/**
 * Public copy must not say "free" or "at no cost", and must not mention a
 * 1-hour consult, complimentary, or a second price. Hyphenated compounds
 * such as cookie-free still match \bfree\b and fail.
 *
 * Allowed public price wording is PUBLISHED_MAP_PRICE plus the /restaurants
 * Shift-Handoff Assessment promo phrases. Variants such as "from $1,000" or
 * a bare leftover "$1,000" fail leftoverPrices().
 */
export type LeftoverFreeOptions = {
  allowNotFree?: boolean;
};

export const PUBLISHED_MAP_PRICE = "AI Opportunity Maps start at $1,000.";

const ALLOWED_PRICE_PHRASES = [
  PUBLISHED_MAP_PRICE,
  RESTAURANTS_PROMO_PRICE,
  RESTAURANTS_META_PRICE,
] as const;

const FORBIDDEN_PRICE_VARIANTS: Array<[RegExp, string]> = [
  [/from\s+\$\s?1,?000/i, "from $1,000"],
  [/from\s+\$\s?1000\b/i, "from $1000"],
  [/paid engagement from\s+\$/i, "paid engagement from $"],
  [/paid work,\s*from\s+\$/i, "paid work from $"],
  [/a paid (?:AI )?Opportunity Map,\s*from/i, "paid map from"],
  [/\bstarting at\s+\$\s?1,?000/i, "starting at $1,000"],
];

function withoutMarkup(text: string) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, "");
}

function withoutAllowedPrices(text: string) {
  return ALLOWED_PRICE_PHRASES.reduce(
    (next, phrase) => next.split(phrase).join(""),
    withoutMarkup(text),
  );
}

export function leftoverPrices(text: string): string[] {
  const leftover = withoutAllowedPrices(text);
  const hits: string[] = [];
  for (const [pattern, label] of FORBIDDEN_PRICE_VARIANTS) {
    if (pattern.test(withoutMarkup(text))) hits.push(label);
  }
  if (/\$\s?1,?000/.test(leftover)) hits.push("$1,000");
  if (/\$\s?1000\b/.test(leftover)) hits.push("$1000");
  if (/\$\s?2,?000/.test(leftover)) hits.push("$2,000");
  if (/\$\s?3,?000/.test(leftover)) hits.push("$3,000");
  if (
    /from \$\s?\d{1,3},\d{3}/i.test(leftover) &&
    !hits.includes("from $1,000")
  ) {
    hits.push("from $");
  }
  return hits;
}

export function leftoverFree(
  text: string,
  options: LeftoverFreeOptions = {},
): string | null {
  let stripped = text;
  if (options.allowNotFree) {
    stripped = stripped.replace(
      /(?:not|never|isn't|aren't|won't|is not|are not)\s+(?:a\s+|an\s+|the\s+|start\s+)?free/gi,
      " ",
    );
  }
  if (/\bat no cost\b/i.test(stripped)) return "at no cost";
  if (/\bno cost\b/i.test(stripped)) return "no cost";
  if (/\bcomplimentary\b/i.test(stripped)) return "complimentary";
  if (/\b1-hour\b/i.test(stripped)) return "1-hour";
  if (/\bconsultations?\b/i.test(stripped) || /\bconsult\b/i.test(stripped)) {
    return "consult";
  }
  if (stripped.includes("$2,000")) return "$2,000";
  if (stripped.includes("$3,000")) return "$3,000";
  if (/\$[\d,.]+\s*[–—-]\s*\$[\d,.]+/.test(stripped)) return "price range";
  const priceHits = leftoverPrices(stripped);
  if (priceHits.length > 0) return priceHits[0];
  if (/\bfree\b/i.test(stripped)) return "free";
  return null;
}
