/** Three sample spoken replies used by `npm run voice:sample` and its tests. */
export const SARAH_ELEVENLABS_VOICE_ID = "dD7THXG4BVkLBK6CMxrw";

export const VOICE_SAMPLE_REPLIES = [
  {
    slug: "greeting",
    label: "greeting",
    text: "Hi, I'm Sarah, StorenTech's AI assistant. What kind of business do you run, and what's taking up too much of your team's time?",
  },
  {
    slug: "price",
    label: "price",
    text: "AI Opportunity Maps start at $1,000. Typical first builds go live in a few weeks after the Map. Book a call if you want to talk it through.",
  },
  {
    slug: "opportunity-map",
    label: "AI Opportunity Map",
    text: "An AI Opportunity Map is a comprehensive deep-dive report on your business, not a quick assessment or a generic checklist. Each Map includes an Automation ROI Analysis.",
  },
] as const;
