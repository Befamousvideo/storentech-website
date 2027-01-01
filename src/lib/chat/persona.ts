/**
 * Visitor-facing chatbot persona.
 * Mary Marketer owns the name and voice: swap this object only.
 * Vincent picked "Sarah" as the default name. It shows in the header and
 * greeting through the chrome exception; replies still strip person names.
 */
export const CHAT_PERSONA = {
  name: "Sarah",
  roleLine: "StorenTech AI assistant",
  avatarSrc: "/chat-assistant.svg",
  avatarAlt: "Illustrated AI assistant named Sarah",
  greeting:
    "Hi, I'm Sarah, StorenTech's AI assistant. What kind of business do you run, and what's taking up too much of your team's time?",
} as const;

/** The configured name may appear in the header and greeting only. */
export function isPersonaChromeText(text: string) {
  return (
    text === CHAT_PERSONA.name ||
    text === CHAT_PERSONA.greeting ||
    text === CHAT_PERSONA.roleLine
  );
}
