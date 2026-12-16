const TOOL_NAMES = [
  "costar",
  "mls",
  "jobboss",
  "job boss",
  "clio",
  "servicetitan",
  "shopify",
  "hubspot",
  "salesforce",
  "quickbooks",
  "calendly",
  "excel",
  "gorgias",
  "jobber",
  "housecall pro",
  "housecall",
];

const TOOL_RE = new RegExp(
  `\\b(?:${TOOL_NAMES.map((name) => name.replace(/\s+/g, "\\s+")).join("|")})\\b`,
  "i",
);

const CONNECT_RE =
  /\b(?:connect|integrate|integration|pull|sync|plug(?:\s+|-)?in|compatible|work with)\b/i;

/** Visitor-safe product names the Title Case name filter must not rewrite. */
export const PRODUCT_SAFE_NAMES = [
  "CoStar",
  "MLS",
  "JobBOSS",
  "Clio",
  "ServiceTitan",
  "Shopify",
  "HubSpot",
  "Salesforce",
  "QuickBooks",
  "Calendly",
  "Excel",
  "Gorgias",
  "Jobber",
  "Housecall Pro",
] as const;

export const BRIDGE_REPLY =
  "Some stacks connect cleanly, some need a small bridge. The AI Opportunity Map decides what connects. Where does staff re-enter data today: leads, booking, or follow-up?";

export function isNamedToolQuestion(text: string) {
  const q = text.trim();
  if (!TOOL_RE.test(q)) return false;
  TOOL_RE.lastIndex = 0;
  return CONNECT_RE.test(q) || /\bpull\b/i.test(q);
}

export function mentionsNamedTool(text: string) {
  const hit = TOOL_RE.test(text);
  TOOL_RE.lastIndex = 0;
  return hit;
}
