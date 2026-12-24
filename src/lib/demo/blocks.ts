import {
  DEMO_SERVICE_BODIES,
  DEMO_SERVICE_CHATBOT,
  DEMO_SERVICE_OPPORTUNITY_MAP,
  DEMO_SERVICE_VOICE_AGENT,
  DEMO_SLOT4_TITLES,
} from "@/lib/demo/copy";
import type {
  DemoCtaKind,
  DemoProspect,
  DemoSlot4,
} from "@/lib/demo/prospects";

export type DemoServiceItem = {
  title: string;
  body: string;
};

export function demoCtaKind(prospect: DemoProspect): DemoCtaKind {
  return prospect.cta ?? "book";
}

export function demoSlot4(prospect: DemoProspect): DemoSlot4 {
  return prospect.slot4 ?? "missed-call-textback";
}

export function demoShowOffer(prospect: DemoProspect): boolean {
  return prospect.showOffer === true;
}

export function demoShowMessageVincent(prospect: DemoProspect): boolean {
  return prospect.showMessageVincent === true;
}

export function demoServiceItems(prospect: DemoProspect): DemoServiceItem[] {
  const items: DemoServiceItem[] = [
    {
      title: DEMO_SERVICE_OPPORTUNITY_MAP,
      body: DEMO_SERVICE_BODIES.opportunityMap,
    },
    {
      title: DEMO_SERVICE_VOICE_AGENT,
      body: DEMO_SERVICE_BODIES.voiceAgent,
    },
    {
      title: DEMO_SERVICE_CHATBOT,
      body: DEMO_SERVICE_BODIES.chatbot,
    },
  ];
  const slot4 = demoSlot4(prospect);
  if (slot4 === "hidden") return items;
  items.push({
    title: DEMO_SLOT4_TITLES[slot4],
    body:
      slot4 === "missed-call-textback"
        ? DEMO_SERVICE_BODIES.missedCallTextback
        : DEMO_SERVICE_BODIES.placeholder,
  });
  return items;
}
