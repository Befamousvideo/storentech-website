/**
 * Vincent 9:01 PT: site page copy must not say "free" or "at no cost",
 * and must not mention a 1-hour consult, complimentary, or a second price.
 * A blog negation that the Map or builds are paid should avoid the word
 * "free" when possible.
 */
export type LeftoverFreeOptions = {
  allowNotFree?: boolean;
};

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
  if (/\bfree\b/i.test(stripped)) return "free";
  return null;
}
