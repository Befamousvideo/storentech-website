/**
 * Visitor-facing chatbot persona.
 * Mary Marketer owns the name and voice: swap this object only.
 * Default is a neutral placeholder. Do not ship "Sarah" until Vincent approves.
 */
export const CHAT_PERSONA = {
  name: "StorenTech assistant",
  roleLine: "StorenTech AI assistant",
  avatarSrc: "/chat-assistant.svg",
  avatarAlt: "Illustrated StorenTech assistant",
  greeting:
    "Hi, I'm the StorenTech assistant. What kind of business do you run, and what's taking up too much of your team's time?",
} as const;

export const PERSONA_NAME_UNAPPROVED = "Sarah";

export function isUnapprovedPersonaName(name: string) {
  return name.trim().toLowerCase() === PERSONA_NAME_UNAPPROVED.toLowerCase();
}

/** The configured name may appear in the header and greeting only. */
export function isPersonaChromeText(text: string) {
  return (
    text === CHAT_PERSONA.name ||
    text === CHAT_PERSONA.greeting ||
    text === CHAT_PERSONA.roleLine
  );
}
