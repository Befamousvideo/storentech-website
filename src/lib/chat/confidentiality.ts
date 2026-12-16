export const CONFIDENTIALITY_REPLY =
  "We do not publish or share client names. Anonymized examples of the work are available.";

const SECURITY_CLAIM_RE =
  /\b(?:ndas?|n\.d\.a\.?|non-?disclosure|encryption|encrypted|soc\s*2|hipaa|iso\s*27001|pci[-\s]?dss|gdpr|certif(?:y|ied|ication)s?)\b/i;

const INVENTED_SECURITY_RE =
  /\b(?:strict non-?disclosure(?: terms)?|secure(?:ly)?,?\s+controlled environment|secure environment)\b/i;

export function isConfidentialityQuestion(text: string) {
  const q = text.trim().toLowerCase().replace(/['’]/g, "'");
  if (/\bwho are your clients\b/.test(q)) return true;
  if (/\bshow me results\b/.test(q) && /\bclients?\b/.test(q)) return true;
  if (/\bclient logos\b/.test(q) || /\bcase stud/.test(q)) return true;
  if (/\bhow do you protect confidential\b/.test(q)) return true;
  if (/\bprotect confidential client information\b/.test(q)) return true;
  if (/\bpublish (?:or share )?(?:who our |your )?(?:client|customer) names\b/.test(q)) {
    return true;
  }
  return false;
}

export function hasBannedSecurityClaim(text: string) {
  return SECURITY_CLAIM_RE.test(text) || INVENTED_SECURITY_RE.test(text);
}

export function rewriteClientPhrasing(text: string) {
  return text
    .replace(/\bwe can help\b/gi, "StorenTech can help")
    .replace(/\bwe help\b/gi, "StorenTech helps")
    .replace(/\bour clients\b/gi, "clients")
    .replace(/\bclients we serve\b/gi, "clients")
    .replace(/\bbusinesses we work with\b/gi, "businesses")
    .replace(/\b(?:storen ?tech |we )works with\b/gi, "StorenTech helps")
    .replace(/\bworks with\b/gi, "helps")
    .replace(/\bhighest-ROI opportunities\b/gi, "the opportunities that pay back first")
    .replace(/\bhighest[- ]ROI\b/gi, "highest payback")
    .replace(/\bexact ROI\b/g, "return on investment")
    .replace(/\bexact payback\b/gi, "payback")
    .replace(/\branks exactly which\b/gi, "ranks which")
    .replace(/\byour exact setup\b/gi, "your setup")
    .replace(
      /\bone of the common wins we see in dental practices\b/gi,
      "a common first win for dental offices",
    )
    .replace(/\b(?:one of the )?common wins we(?:'ve| have)? see(?:n)?\b/gi, "a common first win")
    .replace(/\bwe(?:'ve| have) seen\b/gi, "that come up")
    .replace(/\bwe see\b/gi, "that come up");
}

export function rewriteSecurityClaims(text: string, question = "") {
  if (isConfidentialityQuestion(question) || hasBannedSecurityClaim(text)) {
    if (isConfidentialityQuestion(question) || /client names|who our clients|results/i.test(question)) {
      return CONFIDENTIALITY_REPLY;
    }
    const stripped = text
      .replace(SECURITY_CLAIM_RE, "")
      .replace(INVENTED_SECURITY_RE, "")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/\s+\./g, ".")
      .trim();
    return stripped || CONFIDENTIALITY_REPLY;
  }
  return text;
}
