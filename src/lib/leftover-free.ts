/**
 * Vincent's offer-ladder rule: "free" is allowed only inside
 * "free 15-minute call" or "free 15-minute conversation"
 * (plus /contractors "free 15-minute intro call" and "at no cost"
 * for that same call). Blog copy may say something is not free.
 */
const ALLOWED_FREE =
  /free\s+15-minute\s+(?:intro\s+)?(?:call|conversation)/gi;

export type LeftoverFreeOptions = {
  allowNotFree?: boolean;
  allowAtNoCost?: boolean;
};

export function leftoverFree(
  text: string,
  options: LeftoverFreeOptions = {},
): string | null {
  let stripped = text.replace(ALLOWED_FREE, " ");
  if (options.allowAtNoCost) {
    stripped = stripped.replace(/at no cost/gi, " ");
  }
  if (options.allowNotFree) {
    stripped = stripped.replace(
      /(?:not|never|isn't|aren't|won't|is not|are not)\s+(?:a\s+|an\s+|the\s+|start\s+)?free/gi,
      " ",
    );
  }
  if (/\bfree consult(?:ation)?\b/i.test(stripped)) return "free consult";
  if (/\bfree call\b/i.test(stripped)) return "free call";
  if (
    /\bfree\b.{0,48}\b(map|consult|build|setup|automation|audit|assessment|demo)\b/i.test(
      stripped,
    )
  ) {
    return "free next to paid offer";
  }
  if (
    /\b(map|consult|build|setup|automation|audit|assessment|demo)\b.{0,48}\bfree\b/i.test(
      stripped,
    )
  ) {
    return "paid offer next to free";
  }
  if (/\bfree\b/i.test(stripped)) return "unexpected free";
  return null;
}
