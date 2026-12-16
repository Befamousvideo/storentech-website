import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  fromSpokenAi,
  toSpokenAi,
  toSpokenGreeting,
  VAPI_SPOKEN_AI_REPLACEMENTS,
} from "@/lib/voice-chat/speak-ai";
import {
  filterDisplayedVoiceTranscript,
  filterSpokenVoiceReply,
} from "@/lib/voice-chat/filter";
import { VOICE_CHANNEL_RULES, VOICE_CHAT_INSTRUCTIONS } from "@/lib/voice-chat/prompt";
import { leftoverFree } from "@/lib/leftover-free";
import { CLOSING_VARIANTS } from "@/lib/chat/closing";
import { startsWithWarmWelcome } from "@/lib/chat/discovery";
import { VOICE_SAMPLE_REPLIES } from "@/lib/voice-chat/samples";

describe("spoken AI letters", () => {
  it("sends standalone AI to the voice as ay eye and keeps AI on the transcript", () => {
    const source = "An AI Opportunity Map is how we rank AI work.";
    const spoken = toSpokenAi(source);
    expect(spoken).toBe("An ay, eye Opportunity Map is how we rank ay, eye work.");
    expect(spoken).not.toMatch(/\bAI\b/);
    expect(spoken).not.toMatch(/A\.\s*I\./);
    expect(fromSpokenAi(spoken)).toBe(source);
    expect(filterDisplayedVoiceTranscript("An ay, eye Opportunity Map ranks ay eye work.")).toBe(
      "An AI Opportunity Map ranks AI work.",
    );
    expect(filterDisplayedVoiceTranscript("An ay eye Opportunity Map ranks ay eye work.")).toBe(
      "An AI Opportunity Map ranks AI work.",
    );
  });

  it("rewrites AI-hyphen compounds and leaves MAIL and AIR alone", () => {
    expect(toSpokenAi("AI-powered chat for EMAIL and MAIL.")).toBe(
      "ay, eye powered chat for EMAIL and MAIL.",
    );
    expect(toSpokenAi("Email the AIR report.")).toBe("Email the AIR report.");
    expect(toSpokenAi("A.I.-powered tools and A. I. intake.")).toBe(
      "ay, eye powered tools and ay, eye intake.",
    );
    expect(fromSpokenAi("ay, eye powered chat")).toBe("AI powered chat");
    expect(fromSpokenAi("ay eye powered chat")).toBe("AI powered chat");
  });

  it("keeps the website voice prompt leftover-free and includes spoken-letter guidance", () => {
    expect(leftoverFree(VOICE_CHANNEL_RULES)).toBeNull();
    expect(VOICE_CHAT_INSTRUCTIONS).toContain(VOICE_CHANNEL_RULES);
    expect(VOICE_CHAT_INSTRUCTIONS).toMatch(/ay eye/);
    expect(VOICE_CHAT_INSTRUCTIONS).toMatch(/EVERY spoken reply/);
    expect(VOICE_CHAT_INSTRUCTIONS).not.toMatch(/A\. I\./);
    expect(VOICE_CHAT_INSTRUCTIONS).toMatch(/Do not read URLs/);
    expect(VOICE_CHAT_INSTRUCTIONS).toMatch(/Never read phone numbers/);
  });

  it("exposes Vapi formatPlan replacements for every spoken reply", () => {
    expect(VAPI_SPOKEN_AI_REPLACEMENTS.some((row) => row.regex === "\\bAI\\b")).toBe(true);
    expect(VAPI_SPOKEN_AI_REPLACEMENTS.some((row) => row.regex === "\\bAI Opportunity Map\\b")).toBe(
      true,
    );
    expect(
      VAPI_SPOKEN_AI_REPLACEMENTS.every((row) => /ay,? eye/.test(row.value)),
    ).toBe(true);
    expect(
      VAPI_SPOKEN_AI_REPLACEMENTS.find((row) => row.regex === "\\bAI Opportunity Map\\b")?.value,
    ).toBe("ay, eye Opportunity Map");
    expect(
      VAPI_SPOKEN_AI_REPLACEMENTS.find((row) => row.regex === "\\bAI Opportunity Maps\\b")?.value,
    ).toBe("ay, eye Opportunity Maps");
    expect(toSpokenAi("AI Opportunity Maps start at $1,000.")).toBe(
      "ay, eye Opportunity Maps start at $1,000.",
    );
    expect(toSpokenAi("AI Opportunity Maps start at $1,000.")).not.toMatch(/\bII\b/);
    expect(VAPI_SPOKEN_AI_REPLACEMENTS.find((row) => row.regex === "\\bAI\\b")?.value).toBe(
      "ay, eye",
    );
  });

  it("strips feel free and unapproved closes, and keeps one question", () => {
    const free = filterDisplayedVoiceTranscript(
      "Fair to ask. Feel free to ask more. Book a call if you want to talk it through.",
      "This is just another AI scam. Bots are useless.",
    );
    expect(leftoverFree(free)).toBeNull();
    expect(free).not.toMatch(/\bfree\b/i);
    expect(free).not.toMatch(/talk it through/i);
    expect(CLOSING_VARIANTS.some((variant) => free.includes(variant))).toBe(true);

    const twoQ = filterDisplayedVoiceTranscript(
      "Accounting firms often feel that crunch. How many staff? What tools do you use today?",
      "We're an accounting firm.",
    );
    expect((twoQ.match(/\?/g) ?? []).length).toBe(1);
    expect(startsWithWarmWelcome(twoQ)).toBe(true);

    const brokers = filterDisplayedVoiceTranscript(
      "Welcome! Where do inquiries or deals stall: missed calls, slow follow-up, or deal screening?",
      "Our brokers spend hours on follow-up emails.",
    );
    expect(brokers).not.toMatch(/^Welcome!/i);
    expect(brokers).toMatch(/follow-up emails/i);
    expect(brokers).not.toMatch(/Where do inquiries or deals stall/i);

    const estimates = filterDisplayedVoiceTranscript(
      "What industry is your business in? Estimates going out with no follow-up is a leak.",
      "Estimates go out and nobody follows up.",
    );
    expect(estimates).not.toMatch(/what industry is your business/i);
  });

  it("transforms the three voice:sample replies the same way", () => {
    expect(VOICE_SAMPLE_REPLIES).toHaveLength(3);
    const mapSample = VOICE_SAMPLE_REPLIES.find((row) => row.slug === "opportunity-map");
    expect(VOICE_SAMPLE_REPLIES.find((row) => row.slug === "price")?.text).not.toMatch(
      /talk it through/i,
    );
    expect(toSpokenAi(mapSample?.text ?? "")).toContain("ay, eye Opportunity Map");
    expect(toSpokenAi(mapSample?.text ?? "")).not.toContain("ay eye Opportunity Map");
    const greetingSpoken = toSpokenGreeting(VOICE_SAMPLE_REPLIES[0]?.text ?? "");
    expect(greetingSpoken).toContain("ay, eye assistant");
    expect(greetingSpoken).not.toMatch(/\bAI\b/);
    expect(fromSpokenAi(greetingSpoken)).toContain("AI assistant");
    expect(toSpokenAi(VOICE_SAMPLE_REPLIES[0]?.text ?? "")).not.toMatch(/\bAI\b/);
  });

  it("speaks the post-filtered reply, not the raw model text", () => {
    const raw =
      "Welcome! Feel free to Book a call. The AI Opportunity Map ranks that. What tools do you use?";
    const spoken = filterSpokenVoiceReply(raw, "I own a mfg company.");
    expect(spoken).toMatch(/people or plants/i);
    expect(spoken).not.toMatch(/feel free/i);
    expect(spoken).not.toMatch(/^Welcome!/i);
    expect(spoken).not.toMatch(/\bAI\b/);
    expect(spoken).toMatch(/ay,? eye|people or plants/i);
  });

  it("strips all-caps ROI and useful-context sentences from spoken replies", () => {
    const spoken = filterSpokenVoiceReply(
      "JobBOSS is useful context. Each Map includes an Automation ROI Analysis.",
      "What is an AI Opportunity Map?",
    );
    expect(spoken).not.toMatch(/useful context/i);
    expect(spoken).not.toMatch(/\bROI\b/);
    expect(spoken).toMatch(/return-on-investment analysis/i);
  });

  it("speaks AI Opportunity Map as ay, eye Opportunity Map and splits semicolons", () => {
    const raw =
      "After-hours job details can be captured and handed to your team; the AI Opportunity Map ranks how that meets the dispatch software you named. The AI Opportunity Map ranks what to build first.";
    const displayed = filterDisplayedVoiceTranscript(raw, "What would you automate first?");
    expect(displayed).not.toContain(";");
    expect((displayed.match(/The AI Opportunity Map ranks/gi) ?? []).length).toBeLessThanOrEqual(1);
    const spoken = filterSpokenVoiceReply(raw, "What would you automate first?");
    expect(spoken).toContain("ay, eye Opportunity Map");
    expect(spoken).not.toMatch(/\bay eye Opportunity Map\b/);
    expect(spoken).not.toMatch(/\bAI\b/);
    expect(fromSpokenAi(spoken)).toMatch(/AI Opportunity Map/);
  });

  it("runs voice:sample through eleven_v4_turbo without an argv path check", () => {
    const source = readFileSync(join(process.cwd(), "scripts/voice-sample.ts"), "utf8");
    expect(source).toMatch(/model_id:\s*"eleven_v4_turbo"/);
    expect(source).toMatch(/toSpokenGreeting/);
    expect(source).toMatch(/toSpokenAi/);
    expect(source).toMatch(/main\(\)\.catch/);
    expect(source).not.toMatch(/process\.argv\[1\]/);
  });
});
