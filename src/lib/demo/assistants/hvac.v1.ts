import hvacDemoAssistantV1 from "@/lib/demo/assistants/hvac.v1.json";

export const HVAC_DEMO_ASSISTANT_VERSION = "hvac.v1" as const;

export type HvacDemoAssistantConfig = typeof hvacDemoAssistantV1;

/** Paste-ready Vapi Create Assistant payload for a separate demo org. */
export const HVAC_DEMO_ASSISTANT_V1: HvacDemoAssistantConfig =
  hvacDemoAssistantV1;
