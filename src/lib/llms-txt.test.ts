import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const LLMS_PATH = join(process.cwd(), "public/llms.txt");
const ORIGIN = "https://www.storentechai.com";
const PRIVATE_PATHS = ["/ceo", "/cfo", "/ops", "/pay", "/redo", "/api", "/for"];

describe("llms.txt", () => {
  const bytes = readFileSync(LLMS_PATH);
  const text = bytes.toString("utf8");

  it("is the approved static file with a trailing newline", () => {
    expect(bytes[bytes.length - 1]).toBe(0x0a);
    expect(text.startsWith("# StorenTech AI\n")).toBe(true);
    expect(text).toContain("## Pages");
    expect(text).toContain("## Blog");
    expect(text).toContain(
      "- [Don't Chase Every New AI Model: How to Pick (and Stick With) What Works](https://www.storentechai.com/blog/dont-chase-every-new-ai-model): New AI models keep arriving. See how an Orange County small business can pick one based on its own work and switch only for a good reason.",
    );
    expect(text.indexOf("dont-chase-every-new-ai-model")).toBeLessThan(
      text.indexOf("ai-got-84-percent-cheaper-in-2026"),
    );
    expect(text).toContain(
      "- [AI Got 84% Cheaper in 2026: What That Means for Your Business](https://www.storentechai.com/blog/ai-got-84-percent-cheaper-in-2026): OpenRouter's State of AI 2026 report shows the average price of a million AI tokens fell 84% this year. Here is what that means for your business.",
    );
    expect(text.indexOf("ai-got-84-percent-cheaper-in-2026")).toBeLessThan(
      text.indexOf("ai-agents-took-over-2026-five-everyday-jobs-2027"),
    );
    expect(text).toContain(
      "- [2026 Was the Year AI Agents Took Over: 5 Everyday Jobs an Agent Can Handle in 2027](https://www.storentechai.com/blog/ai-agents-took-over-2026-five-everyday-jobs-2027): AI agents sent 79% of tokens on OpenRouter in November 2026. Here is what an agent is and five everyday jobs one can handle in 2027.",
    );
    expect(
      text.indexOf("ai-agents-took-over-2026-five-everyday-jobs-2027"),
    ).toBeLessThan(text.indexOf("use-more-ai-pay-the-same-or-less"));
    expect(text).toContain(
      "- [Use More AI, Pay the Same (or Less)](https://www.storentechai.com/blog/use-more-ai-pay-the-same-or-less): In OpenRouter's 2026 report, 57% of enterprise accounts used more AI in November than June, and 31% of those spent the same or less.",
    );
    expect(text.indexOf("use-more-ai-pay-the-same-or-less")).toBeLessThan(
      text.indexOf("what-ai-really-costs-per-task"),
    );
    expect(text).toContain(
      "- [What AI Really Costs Per Task, and How to Keep It Predictable](https://www.storentechai.com/blog/what-ai-really-costs-per-task): Worried an AI bill will balloon? See what a task really costs to run, how to track cost per result, and how an AI Opportunity Map keeps spend predictable.",
    );
    expect(text.indexOf("what-ai-really-costs-per-task")).toBeLessThan(
      text.indexOf("ai-outbound-callbacks-what-to-settle-first"),
    );
    expect(text).toContain(
      "- [Should AI Call Your Clients Back? What to Settle Before It Dials](https://www.storentechai.com/blog/ai-outbound-callbacks-what-to-settle-first): AI can now place outbound calls through your existing phone line. What an Orange County firm or contractor should settle before letting AI call anyone.",
    );
    expect(text.indexOf("ai-outbound-callbacks-what-to-settle-first")).toBeLessThan(
      text.indexOf("comparing-ai-consultants-what-you-are-buying"),
    );
    expect(text).toContain(
      "- [Comparing AI Help? Know Whether You're Buying a Checklist, a Working Pilot or a Monthly Service](https://www.storentechai.com/blog/comparing-ai-consultants-what-you-are-buying): An AI audit, a working pilot and a monthly service are different things. Five plain questions an Orange County owner can use to compare AI proposals.",
    );
    expect(text.indexOf("comparing-ai-consultants-what-you-are-buying")).toBeLessThan(
      text.indexOf("law-firm-case-status-updates"),
    );
    expect(text).toContain(
      "- [When Clients Keep Calling for Case Updates, What Should an Orange County Firm Try First?](https://www.storentechai.com/blog/law-firm-case-status-updates): Existing clients calling for case updates eat staff time. What an Orange County firm can try first, and why a person should approve every status update.",
    );
    expect(text.indexOf("law-firm-case-status-updates")).toBeLessThan(
      text.indexOf("weekly-report-download-rebuild"),
    );
    expect(text).toContain(
      "- [The Weekly Report Your Office Still Downloads and Rebuilds by Hand](https://www.storentechai.com/blog/weekly-report-download-rebuild): If someone in your Orange County office rebuilds the same report every week from two portals, here is what to check first before reaching for AI.",
    );
    expect(text.indexOf("weekly-report-download-rebuild")).toBeLessThan(
      text.indexOf("law-firm-ai-data-storage-check"),
    );
    expect(text).toContain(
      "- [Before Your Law Firm Connects Client Data to a New AI Tool, Check These Storage Settings](https://www.storentechai.com/blog/law-firm-ai-data-storage-check): Before an Orange County law firm puts client data into an AI tool, check where prompts and uploads are stored, who sees them and what's on by default.",
    );
    expect(text.indexOf("law-firm-ai-data-storage-check")).toBeLessThan(
      text.indexOf("office-procedures-ai-instructions"),
    );
    expect(text).toContain(
      "- [Write It Down Once: Turning Your Office's Procedures into Instructions an AI Assistant Can Follow](https://www.storentechai.com/blog/office-procedures-ai-instructions): How Orange County owners can write one office procedure so a person or AI assistant can follow it — with a human approving anything that leaves the office.",
    );
    expect(text.indexOf("office-procedures-ai-instructions")).toBeLessThan(
      text.indexOf("california-law-firm-ai-receptionist"),
    );
    expect(text).toContain(
      "- [Can a California Law Firm Use an AI Receptionist? What the State Bar's AI Guidance Asks of You](https://www.storentechai.com/blog/california-law-firm-ai-receptionist): What the State Bar of California's generative AI guidance asks of firms considering an AI receptionist. Not legal advice.",
    );
    expect(text.indexOf("california-law-firm-ai-receptionist")).toBeLessThan(
      text.indexOf("law-firm-missed-calls"),
    );
    expect(text).toContain(
      "- [When a Potential Client Calls Your Law Firm After Hours, What Happens?](https://www.storentechai.com/blog/law-firm-missed-calls): What a potential client hears when they call an Orange County law firm after hours, and what to fix first so fewer callers hang up.",
    );
    expect(text.indexOf("law-firm-missed-calls")).toBeLessThan(
      text.indexOf("questions-before-hiring-ai-developer"),
    );
    expect(text).toContain(
      "- [5 Questions to Ask Before Hiring an AI Developer](https://www.storentechai.com/blog/questions-before-hiring-ai-developer): Before you hire anyone to build AI for your business, ask these five questions about scope, account ownership, support and how to switch it off.",
    );
    expect(text.indexOf("questions-before-hiring-ai-developer")).toBeLessThan(
      text.indexOf("ai-phone-agent-changed-overnight"),
    );
    expect(text).toContain(
      "- [Your AI Phone Agent May Have Changed Overnight. Here's How to Tell.](https://www.storentechai.com/blog/ai-phone-agent-changed-overnight): Many AI phone tools update themselves without asking. Here's how an owner can tell which version is running, test after an update and lock it.",
    );
    expect(text.indexOf("ai-phone-agent-changed-overnight")).toBeLessThan(
      text.indexOf("after-hours-calls-contractors"),
    );
    expect(text).toContain(
      "- [What After-Hours Calls Are Worth to a Plumbing or HVAC Business](https://www.storentechai.com/blog/after-hours-calls-contractors): A simple way for Orange County plumbing, HVAC and other contractors to work out what missed after-hours calls cost, using your own numbers.",
    );
    expect(text.indexOf("after-hours-calls-contractors")).toBeLessThan(
      text.indexOf("pick-first-ai-project"),
    );
    expect(text).toContain(
      "- [Start With One Problem: How a Small Business Should Pick Its First AI Project](https://www.storentechai.com/blog/pick-first-ai-project): Don't start with an AI tool. Start with one problem. A simple way for small-business owners to pick a first AI project that pays off and is easy to check.",
    );
    expect(text.indexOf("pick-first-ai-project")).toBeLessThan(
      text.indexOf("hugging-face-github-explained"),
    );
    expect(text).toContain(
      "- [Hugging Face and GitHub, Explained: What They Are and Why Your AI Work Should Live There](https://www.storentechai.com/blog/hugging-face-github-explained): Hugging Face and GitHub in plain English: what each one does, why your AI tools and code should live there, and five questions to ask your developer.",
    );
    expect(text.indexOf("hugging-face-github-explained")).toBeLessThan(
      text.indexOf("ai-sorts-leads-service-requests"),
    );
    expect(text).toContain(
      "- [AI Can Sort Your Leads and Service Requests in Seconds. Here's Where a Person Should Still Decide.](https://www.storentechai.com/blog/ai-sorts-leads-service-requests): AI can now sort leads and service requests almost instantly. Here's what to let it sort, and the decisions a person in your business should still make.",
    );
    expect(text.indexOf("ai-sorts-leads-service-requests")).toBeLessThan(
      text.indexOf("ai-voice-agent-small-business"),
    );
    expect(text).toContain(
      "- [What a Voice Agent Can Do for a Small Business: Answer, Book, Sell](https://www.storentechai.com/blog/ai-voice-agent-small-business): An AI voice agent can answer every call, book appointments and handle sales questions for contractors and field service firms, while your team owns the customer.",
    );
    expect(text).toContain(
      "- [Is Your Automation Actually Working?](https://www.storentechai.com/blog/monthly-automation-check-up): Automations rarely crash loudly. They quietly stop doing the job. A 10-minute monthly check-up to see if yours are still working.",
    );
    expect(text.indexOf("monthly-automation-check-up")).toBeLessThan(
      text.indexOf("ai-voice-agent-small-business"),
    );
    expect(text.indexOf("ai-voice-agent-small-business")).toBeLessThan(
      text.indexOf("what-should-your-business-ai-be-allowed-to-do"),
    );
    expect(text).toContain(
      "- [Before AI Clicks Submit: 4 Questions to Decide What Your Business AI Is Allowed to Do](https://www.storentechai.com/blog/what-should-your-business-ai-be-allowed-to-do): Before AI clicks a button for your business, answer 4 questions: what it can see, what it can change, what needs your yes, and who owns it.",
    );
    expect(text).toContain(
      "- [Stop Losing Fridays to Portals. How AI Can Pull Reports From Websites That Don't Connect to Anything](https://www.storentechai.com/blog/ai-pull-reports-from-vendor-portals): If your team logs into vendor websites to copy numbers into spreadsheets, AI can now do the reading while a person approves anything that changes.",
    );
    expect(
      text.indexOf("what-should-your-business-ai-be-allowed-to-do"),
    ).toBeLessThan(text.indexOf("ai-pull-reports-from-vendor-portals"));
    expect(text).toContain(
      "- [One Popular AI Model Retires Nov. 30. A 15-Minute Check for Business Owners](https://www.storentechai.com/blog/ai-model-retirement-nov-30-business-checklist): Claude Sonnet 4.5 retires Nov. 30, 2026 on Anthropic's API. A 15-minute check to see if your chatbot, assistant or automation depends on it.",
    );
    expect(text.indexOf("ai-pull-reports-from-vendor-portals")).toBeLessThan(
      text.indexOf("ai-model-retirement-nov-30-business-checklist"),
    );
    expect(text).toContain(
      "- [When AI Agents Don't Stop: What Anthropic's Report Means for Your Business](https://www.storentechai.com/blog/when-ai-agents-dont-stop): AI agents can take actions nobody intended, like submitting the wrong form. Here's what Anthropic's Oct 9 report means for small business owners.",
    );
    expect(text.indexOf("ai-model-retirement-nov-30-business-checklist")).toBeLessThan(
      text.indexOf("when-ai-agents-dont-stop"),
    );
    expect(text.indexOf("when-ai-agents-dont-stop")).toBeLessThan(
      text.indexOf("ai-tool-cleanup-checklist"),
    );
    expect(text).toContain(
      "- [Your Business Probably Has More AI Tools Than You Think. Here's a Cleanup Checklist](https://www.storentechai.com/blog/ai-tool-cleanup-checklist): Your business likely uses more AI than you think. A quick checklist to count every AI tool, who owns it, and what it can touch.",
    );
    expect(text).toContain(
      "- [What Does It Cost to Run an AI Agent?](https://www.storentechai.com/blog/ai-agent-cost-controls): How Orange County owners set budgets, hard caps, and cost-per-workflow tracking before surprise AI bills.",
    );
    expect(text.indexOf("ai-tool-cleanup-checklist")).toBeLessThan(
      text.indexOf("ai-agent-cost-controls"),
    );
    expect(text).toContain(
      "- [NVIDIA Just Put a Safety Boundary Around AI Agents](https://www.storentechai.com/blog/nvidia-ai-agent-safety-explained): What NVIDIA's new open agent safety platform means for small businesses, in plain English.",
    );
    expect(text.indexOf("ai-agent-cost-controls")).toBeLessThan(
      text.indexOf("nvidia-ai-agent-safety-explained"),
    );
    expect(text.indexOf("nvidia-ai-agent-safety-explained")).toBeLessThan(
      text.indexOf("zapier-webhooks-ai-agents"),
    );
    expect(text).toContain("## Optional");
    expect(text).toContain(
      "- [Full content](https://www.storentechai.com/llms-full.txt): Full readable content of public, indexable pages, including services, offers, FAQ, blog posts, and contact.",
    );
    expect(text.indexOf("## Blog")).toBeLessThan(text.indexOf("## Optional"));
  });

  it("does not use the retired Automation ROI Analysis name", () => {
    expect(text).not.toContain("Automation ROI Analysis");
    expect(text).toContain(
      "Book a call, then a paid AI Opportunity Map that shows",
    );
  });

  it("lists the live /services page under Pages", () => {
    expect(text).toContain(
      "- [Services](https://www.storentechai.com/services): StorenTech AI builds and runs AI automations for small businesses in Orange County, California: voice agents, website chat, follow-up, booking, admin, marketing and advertising. Everything starts with an AI Opportunity Map, so you build what pays back first.",
    );
    expect(text.indexOf("## Pages")).toBeLessThan(text.indexOf("/services"));
    expect(text.indexOf("/services")).toBeLessThan(text.indexOf("## Blog"));
  });

  it("lists the live /restaurants page under Pages", () => {
    expect(text).toContain(
      "- [Restaurants](https://www.storentechai.com/restaurants): Tickets, prep notes, 86'd items and to-dos get lost between shifts. A Shift-Handoff Assessment is a first step for independent OC restaurants.",
    );
    expect(text.indexOf("## Pages")).toBeLessThan(text.indexOf("/restaurants"));
    expect(text.indexOf("/restaurants")).toBeLessThan(text.indexOf("## Blog"));
  });

  it("lists the live /contractors page under Pages", () => {
    expect(text).toContain(
      "- [Contractors](https://www.storentechai.com/contractors): StorenTech AI sets up AI phone agents and automations for Southern California contractors.",
    );
    expect(text.indexOf("## Pages")).toBeLessThan(text.indexOf("/contractors"));
    expect(text.indexOf("/contractors")).toBeLessThan(text.indexOf("## Blog"));
  });

  it("uses only absolute www.storentechai.com links", () => {
    const hrefs = [...text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map(
      (match) => match[1],
    );
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(href.startsWith(`${ORIGIN}/`)).toBe(true);
    }
    expect(text).toContain(`${ORIGIN}/opportunity`);
    expect(text).toContain(`${ORIGIN}/ai-map-prompt`);
    expect(text).not.toContain(`${ORIGIN}/free-ai-map`);
    expect(text).not.toContain(`${ORIGIN}/ai-opportunity-map`);
    expect(text).not.toContain(`${ORIGIN}/roia`);
    expect(text).not.toContain(`${ORIGIN}/map`);
    expect(text).not.toContain("https://storentech.com");
    expect(text).not.toMatch(/\bfree\b/i);
  });

  it("keeps private, payment, and API paths out of the file", () => {
    for (const path of PRIVATE_PATHS) {
      expect(text).not.toContain(path);
    }
  });

  it("has no scrapeable phone, email, prices, or banned terms", () => {
    expect(text).not.toContain("tel:");
    expect(text).not.toContain("mailto:");
    expect(text).not.toMatch(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    expect(text).not.toMatch(/\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
    expect(text).not.toMatch(/\$[\d,]+/);
    expect(text).not.toContain("buy.stripe.com");
    expect(text.toLowerCase()).not.toContain(["gr", "ok"].join(""));
    expect(text).not.toMatch(/Blueprint/i);

    const withoutMapPath = text.replaceAll(`${ORIGIN}/opportunity`, "");
    expect(withoutMapPath).not.toMatch(/\bROIA\b/i);
    expect(text).toContain(`${ORIGIN}/opportunity`);
    expect(text).toContain(`${ORIGIN}/ai-map-prompt`);
    expect(text).not.toContain(`${ORIGIN}/free-ai-map`);
    expect(text).not.toContain(`${ORIGIN}/ai-opportunity-map`);
    expect(text).not.toContain(`${ORIGIN}/roia`);
    expect(text).not.toContain(`${ORIGIN}/map`);
    expect(text).not.toMatch(/\bfree\b/i);
  });
});
