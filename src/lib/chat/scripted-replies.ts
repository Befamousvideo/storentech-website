import { BOOK_A_CALL_MARKDOWN } from "@/lib/chat/closing";
import { MAP_PRICE_LINE } from "@/lib/chat/map-answer";

export type ScriptedReply = {
  key: string;
  body: string;
  welcome: boolean;
  rotateClose: boolean;
};

function norm(text: string) {
  return text.trim().toLowerCase().replace(/['’]/g, "'");
}

/** Playbook #4 */
export const PRODUCTION_SCHEDULING_BODY =
  "Yes, AI can help with production scheduling by analyzing order data, machine availability, and constraints to suggest optimized sequences that reduce downtime. For manufacturing teams, StorenTech can also automate RFQ and quote intake, search specs, drawings, and SOP documents, and answer order-status questions. The AI Opportunity Map ranks which of those pays back first for your setup. What's the biggest scheduling bottleneck in your plant right now?";

/** Playbook #8 — "deals and acquisitions", not the slash form. */
export const DEALS_AND_ACQUISITIONS_BODY =
  "StorenTech helps commercial real estate firms analyze buy and sell opportunities with an AI logic engine tied to Continuous Business Intelligence for competitive and market intelligence. The AI Opportunity Map decides exactly what that analysis covers for your business. What's your role in commercial real estate—brokerage, owner, or investor?";

/** Playbook #23 */
export const DENTISTS_BODY =
  "Yes, StorenTech helps dental practices with after-hours front desk calls, patient reminders, and follow-up on unscheduled treatment plans while keeping all clinical work with your team. How many locations and front-desk staff do you have right now?";

/** Playbook #36 */
export const CHASING_DOCUMENTS_BODY =
  "Chasing clients for documents eats up a lot of time for accounting teams. StorenTech can build an AI follow-up system that sends polite, timed reminders and collects missing items through simple chat or forms. That keeps your staff focused on the work that matters. What's your current document or practice management tool?";

/** Playbook #38 — keep this close; do not rotate it. */
export const TAX_ADVICE_BODY =
  `No, AI should not give tax advice to your clients. StorenTech builds tools that handle intake, document collection, and reminders for accounting firms, while keeping all advice with your team. An AI Opportunity Map would rank those time-saving steps first for your practice. Ready when you are: ${BOOK_A_CALL_MARKDOWN} and we'll start with your numbers.`;

/** Playbook #45 — keep this close; do not rotate it. */
export const WEATHER_BODY =
  `I'm sorry, but I can't check the weather. StorenTech helps small businesses plug leaks like missed calls, slow lead follow-up, and admin hours with voice agents, website chat, booking, or ops automation. If it helps, you can ${BOOK_A_CALL_MARKDOWN} and we'll look at your business together.`;

/** E2 / C3.1 */
export const CRE_FIRM_HELP_BODY =
  "Yes, StorenTech helps commercial real estate firms with missed listing and tour inquiries, website chat, and lead follow-up, plus an AI logic engine that analyzes buy and sell opportunities tied to Continuous Business Intelligence (CBI) for competitive and market intelligence. Are you on the brokerage, owner, or investor side?";

/** E4 — slash form "deals/acquisitions". */
export const DEALS_SLASH_ACQUISITIONS_BODY =
  "Yes, StorenTech can build an AI logic engine that analyzes buy and sell opportunities for commercial real estate firms, tied to Continuous Business Intelligence for competitive and market intelligence. The AI Opportunity Map decides exactly what that analysis covers for your setup. What's your role in commercial real estate—brokerage, owner, or investor?";

/** E5 — investor framing, not the brokerage/firm blurb. */
export const CRE_INVESTOR_ANALYSIS_BODY =
  "StorenTech helps commercial real estate investors with an AI logic engine that analyzes buy and sell opportunities, tied to Continuous Business Intelligence for competitive and market intelligence. The AI Opportunity Map decides exactly what that analysis covers. What's your portfolio size?";

/** E8 */
export const TENANT_MAINTENANCE_BODY =
  "Yes, StorenTech can handle tenant maintenance requests for property managers by taking phone or chat intake for the unit, issue description, and photos, then generating a work order and sending a text receipt. This keeps your team in the loop while cutting after-hours admin time. What's your biggest bottleneck right now with these requests?";

/** E9. C2.1 asks the same visitor question on the real pipeline, so it shares this body. */
export const LAW_FIRM_HELP_BODY =
  "Yes, StorenTech helps law firms with after-hours intake, matter-type website chat, and faster lead follow-up so attorneys don't lose prospects. That keeps the human legal work with your team. What's the current size of your firm in terms of attorneys and staff?";

/** E10 — manufacturing engineering team, not generic "work with manufacturers". */
export const MANUFACTURING_ENGINEERING_BODY =
  "Yes, AI can help your manufacturing engineering team with RFQ and quote intake, searching specs, drawings, and SOP documents, answering order-status questions, and running supplier and competitor intelligence through Continuous Business Intelligence (CBI). How many people are on the team, or how many plants do you support?";

/** E12 */
export const DENTAL_OFFICE_WHAT_WOULD_BODY =
  "StorenTech helps dental offices with after-hours front-desk calls, appointment reminders, and follow-up on unscheduled treatment plans so the team spends less time chasing no-shows. We can also add website chat that books or qualifies new patients without pulling staff away from the chair. To make sure we focus on what pays back fastest for you, what's your biggest current bottleneck—missed calls, no-shows, or something else?";

/** 40 / E17 / C9.1 */
export const HOW_MUCH_COST_BODY = `${MAP_PRICE_LINE} We do not publish retainer or build pricing. Ongoing work is scoped after the Map.`;

/** 35c — accounting tools close after a live conversation. */
export const ACCOUNTING_TOOLS_CLOSE_BODY =
  "For a CPA firm, StorenTech can help with after-hours intake, document collection, and missing-item reminders. The AI Opportunity Map ranks what to build first.";

/** Voice playbook #43. Typed chat #43 stays the mixed get-started + discovery reply. */
export const VOICE_43_BODY =
  "Book a call so Vincent can learn about your business. Next is an AI Opportunity Map. Then we build the automations that pay back first, scoped from the Map. For your dental office, are missed calls or unscheduled treatments a bigger issue?";

export const SCRIPTED_REPLY_BODIES: Record<string, string> = {
  "4": PRODUCTION_SCHEDULING_BODY,
  "8": DEALS_AND_ACQUISITIONS_BODY,
  "23": DENTISTS_BODY,
  "36": CHASING_DOCUMENTS_BODY,
  "38": TAX_ADVICE_BODY,
  "45": WEATHER_BODY,
  E2: CRE_FIRM_HELP_BODY,
  "C3.1": CRE_FIRM_HELP_BODY,
  E4: DEALS_SLASH_ACQUISITIONS_BODY,
  E5: CRE_INVESTOR_ANALYSIS_BODY,
  E8: TENANT_MAINTENANCE_BODY,
  E9: LAW_FIRM_HELP_BODY,
  "C2.1": LAW_FIRM_HELP_BODY,
  E10: MANUFACTURING_ENGINEERING_BODY,
  E12: DENTAL_OFFICE_WHAT_WOULD_BODY,
  "40": HOW_MUCH_COST_BODY,
  E17: HOW_MUCH_COST_BODY,
  "C9.1": HOW_MUCH_COST_BODY,
  "35c": ACCOUNTING_TOOLS_CLOSE_BODY,
  voice43: VOICE_43_BODY,
};

type HistoryTurn = { role: "user" | "assistant"; content: string };

function hasAssistantTurn(messages: HistoryTurn[]) {
  return messages.some((row) => row.role === "assistant");
}

export function isHowMuchDoesItCostQuestion(text: string) {
  return /^(?:how much|what) does it cost\??$/.test(norm(text));
}

export function scriptedVoiceReplyFor(question: string) {
  const q = norm(question);
  if (/\bdental office\b/.test(q) && /\bhow do i get started\b/.test(q)) {
    return VOICE_43_BODY;
  }
  return null;
}

export function scriptedReplyFor(
  question: string,
  messages: HistoryTurn[] = [],
): ScriptedReply | null {
  const q = norm(question);
  const inConversation = hasAssistantTurn(messages);

  if (/\bcre investor\b/.test(q) && /\bbuy and sell\b/.test(q)) {
    return { key: "E5", body: CRE_INVESTOR_ANALYSIS_BODY, welcome: true, rotateClose: false };
  }
  if (/\banalyze deals\/acquisitions\b/.test(q) || /\bdeals\/acquisitions\b/.test(q)) {
    return { key: "E4", body: DEALS_SLASH_ACQUISITIONS_BODY, welcome: true, rotateClose: false };
  }
  if (/\banalyze deals and acquisitions\b/.test(q) || /\bdeals and acquisitions\b/.test(q)) {
    return { key: "8", body: DEALS_AND_ACQUISITIONS_BODY, welcome: true, rotateClose: false };
  }
  if (/\bcan you help a commercial real estate firm\b/.test(q)) {
    return { key: "E2", body: CRE_FIRM_HELP_BODY, welcome: true, rotateClose: false };
  }
  if (/\bmanufacturing engineering\b/.test(q) && /\bcan ai help\b/.test(q)) {
    return { key: "E10", body: MANUFACTURING_ENGINEERING_BODY, welcome: true, rotateClose: false };
  }
  if (/\bproduction scheduling\b/.test(q)) {
    return { key: "4", body: PRODUCTION_SCHEDULING_BODY, welcome: true, rotateClose: false };
  }
  if (/\bdo you work with dentists\b/.test(q)) {
    return { key: "23", body: DENTISTS_BODY, welcome: true, rotateClose: false };
  }
  if (/\bwhat would you do for a dental office\b/.test(q)) {
    return { key: "E12", body: DENTAL_OFFICE_WHAT_WOULD_BODY, welcome: true, rotateClose: false };
  }
  if (/\bcan you help a law firm\b/.test(q)) {
    return { key: "E9", body: LAW_FIRM_HELP_BODY, welcome: true, rotateClose: false };
  }
  if (/\btenant maintenance\b/.test(q)) {
    return { key: "E8", body: TENANT_MAINTENANCE_BODY, welcome: true, rotateClose: false };
  }
  if (inConversation && /\bpractice portal\b/.test(q) && /\bemail\b/.test(q)) {
    return {
      key: "35c",
      body: ACCOUNTING_TOOLS_CLOSE_BODY,
      welcome: false,
      rotateClose: true,
    };
  }
  if (/\bchasing\b/.test(q) && /\bdocuments?\b/.test(q)) {
    if (inConversation) return null;
    return { key: "36", body: CHASING_DOCUMENTS_BODY, welcome: true, rotateClose: false };
  }
  if (/\btax advice\b/.test(q)) {
    return { key: "38", body: TAX_ADVICE_BODY, welcome: false, rotateClose: false };
  }
  if (/\bweather\b/.test(q) || /\bforecast\b/.test(q)) {
    return { key: "45", body: WEATHER_BODY, welcome: false, rotateClose: false };
  }
  if (isHowMuchDoesItCostQuestion(question)) {
    return { key: "40", body: HOW_MUCH_COST_BODY, welcome: false, rotateClose: true };
  }
  return null;
}
