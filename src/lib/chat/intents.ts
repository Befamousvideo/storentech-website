import {
  type FaqKnowledgeId,
  getFaqKnowledgeEntry,
} from "@/lib/faq-helper/knowledge";
import type { FaqRetrieval } from "@/lib/faq-helper/retrieve";

function normalize(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9$]+/g, " ")
    .trim();
}

function has(q: string, ...needles: Array<string | RegExp>): boolean {
  return needles.some((needle) =>
    typeof needle === "string" ? q.includes(needle) : needle.test(q),
  );
}

const PRICE_RE =
  /\b(how much|what(?:s| is) the (?:price|cost|fee)|cost|price|pricing|fee|budget|how much is that)\b/;
const TIMELINE_RE =
  /\b(how long|how fast|how soon|how quickly|timeline|turnaround|when can you start|how fast can you start)\b/;
const MAP_RE =
  /\b(opportunity map|opportunity mapping|roi analysis|what(?:s| is) (?:an |the |this )?(?:ai )?map)\b/;
const HOW_IT_WORKS_RE =
  /\b(how (?:does|do) (?:this|it|you|we) work|how it works|what are the steps|the steps|three steps|3 steps|how does working with you start)\b/;
const GET_STARTED_RE =
  /\b(get started|how do i start|how (?:do|can) i (?:begin|start)|first step|how do i get started)\b/;
const CONTACT_RE =
  /\b(contact you|talk to someone|reach you|get in touch|speak (?:to|with)|talk to (?:a )?person|can i talk|how do i contact)\b/;
const LOCATION_RE =
  /\b(where (?:are|is) you|located|are you local|orange county|\boc\b|based in|california|do you serve orange)\b/;
const RESTAURANT_RE = /\brestaurants?\b/;
const HVAC_RE = /\b(hvac|no[- ]heat|no[- ]cool|air conditioning)\b/;
const CONTRACTOR_RE =
  /\b(contractors?|plumbers?|roofers?|home services)\b/;
const CRE_RE =
  /\b(commercial real estate|cre (?:firm|brokerage|broker|investor|office)|real estate (?:firm|broker|investor|compan(?:y|ies)|brokerage))\b/;
const CRE_DEALS_RE =
  /\b(analyze (?:deals?|acquisitions?)|deal analysis|acquisitions?|buy and sell)\b/;
const PROPERTY_RE =
  /\b(property managers?|property management|office buildings?)\b/;
const TENANT_RE =
  /\b(tenant maintenance|maintenance requests?|tenant requests?)\b/;
const LAW_RE = /\b(law firms?|attorneys?|law offices?)\b/;
const MANUFACTURING_RE = /\b(manufactur|mfg)\b/;
const MECHANICAL_RE = /\bmechanical\s+(design|engineering|engineer)\b/;
const DENTAL_RE = /\b(dentists?|dental offices?|dental practices?|dental)\b/;
const RETAIL_RE = /\b(retail|storefront)\b/;
const ACCOUNTANT_RE =
  /\b(accountants?|accounting firms?|cpa firms?|bookkeepers?)\b/;
const CHATBOT_RE =
  /\b(chatbots?|chat bot|website chat|chat on (?:my|our|the) site|add a chat)\b/;
const WEBSITE_RE =
  /\b(websites?|web apps?|web sites?|build (?:a |me )?sites?|do you build websites)\b/;
const FOLLOW_UP_RE = /\b(follow[ -]?ups?|sales follow|crm)\b/;
const MISSED_CALL_RE =
  /\b(missed calls?|voice agents?|phone agents?|after[- ]hours|handle missed|answer my phones)\b/;
const AUTOMATION_RE = /\b(automations?|automate)\b/;
const ONGOING_RE =
  /\b(ongoing|monthly (?:plan|support|retainer)|support plan|retainer)\b/;
const AFTER_MAP_RE =
  /\b(after the map|happens after|build plan|after i buy a map|included after)\b/;
const WHO_RE =
  /\b(who (?:is this|are (?:you|these)|do you work) for|who do you (?:work with|serve|help)|who is this for|industries|who we (?:serve|help))\b/;
const SERVICES_RE =
  /\b(services|what (?:do you|can you) (?:guys )?(?:do|provide|offer|help)|what (?:else|other)|what can you help|tell me about your services|what do you (?:guys )?do)\b/;
const COMPANY_RE =
  /\b(who are you|what is storentech|storentech ai is)\b/;

export type GroundedTopic = FaqKnowledgeId;

/**
 * Map a visitor question (plus prior turns) to a knowledge entry.
 * Generous paraphrase matching — not consecutive-phrase scoring.
 */
export function classifyVisitorTopic(
  queryRaw: string,
  priorUser: string[] = [],
): GroundedTopic | null {
  const q = normalize(queryRaw);
  if (!q) return null;
  void priorUser;

  if (/\bsuper intelligence\b|\bsi (?:vs|different|from)\b/.test(q)) {
    return "super-intelligence";
  }
  if (/\bhumans? in the loop\b|\bhuman touch\b|\bpeople in the loop\b/.test(q)) {
    return "humans-in-loop";
  }
  if (/\bclient logos\b|\bconfidential\b|\bcase studies\b|\bpublish clients\b/.test(q)) {
    return "confidentiality";
  }
  if (RESTAURANT_RE.test(q)) return "restaurants";
  if (HVAC_RE.test(q)) return "hvac";
  if (CONTRACTOR_RE.test(q) && !has(q, "who do you work with", "who is this for")) {
    return "contractors";
  }
  if (CRE_RE.test(q) || CRE_DEALS_RE.test(q)) return "commercial-real-estate";
  if (TENANT_RE.test(q)) return "tenant-requests";
  if (PROPERTY_RE.test(q)) return "property-managers";
  if (MECHANICAL_RE.test(q)) return "mechanical-design";
  if (MANUFACTURING_RE.test(q)) return "manufacturing";
  if (LAW_RE.test(q)) return "law-firms";
  if (DENTAL_RE.test(q)) return "dental";
  if (RETAIL_RE.test(q)) return "retail";
  if (ACCOUNTANT_RE.test(q)) return "accountants";
  if (CHATBOT_RE.test(q)) return "chatbot";
  if (WEBSITE_RE.test(q)) return "websites";
  if (FOLLOW_UP_RE.test(q)) return "follow-up";
  if (MISSED_CALL_RE.test(q)) return "missed-calls";
  if (ONGOING_RE.test(q)) return "retainers";
  if (AFTER_MAP_RE.test(q)) return "build-plan";
  if (PRICE_RE.test(q) || /\b(price|cost|pricing|fee|how much)\b/.test(q)) {
    return "map-price";
  }
  if (MAP_RE.test(q)) return "opportunity-map";
  if (TIMELINE_RE.test(q)) return "timeline";
  if (CONTACT_RE.test(q)) return "contact";
  if (LOCATION_RE.test(q)) return "location";
  if (GET_STARTED_RE.test(q) || HOW_IT_WORKS_RE.test(q)) return "how-it-works";
  if (WHO_RE.test(q)) return "who-we-serve";
  if (COMPANY_RE.test(q)) return "who-we-are";
  if (AUTOMATION_RE.test(q)) return "automations";
  if (SERVICES_RE.test(q)) return "services";

  return null;
}

export function retrieveGroundedEntry(
  queryRaw: string,
  priorUser: string[] = [],
): FaqRetrieval {
  const id = classifyVisitorTopic(queryRaw, priorUser);
  if (!id) {
    return { ok: false, entry: null, score: 0 };
  }
  const entry = getFaqKnowledgeEntry(id);
  if (!entry) {
    return { ok: false, entry: null, score: 0 };
  }
  return { ok: true, entry, score: 10 };
}
