import { homeCopy } from "@/lib/home";
import {
  mapValue,
  servicesNavItems,
  site,
  workGroups,
  type WorkGroup,
} from "@/lib/site";

export const SERVICES_PATH = "/services" as const;

export const SERVICES_META_TITLE =
  "AI Automation Services for Small Business | StorenTech AI";
export const SERVICES_META_DESCRIPTION =
  "Voice agents, website chat, follow-up, booking, admin, marketing and ads for small businesses. AI Opportunity Maps start at $1,000.";

function requireGroup(id: WorkGroup["id"]): WorkGroup {
  const group = workGroups.find((item) => item.id === id);
  if (!group) {
    throw new Error(`Missing work group ${id}`);
  }
  return group;
}

function requireJob(group: WorkGroup, title: string) {
  const job = group.jobs.find((item) => item.title === title);
  if (!job) {
    throw new Error(`Missing work item ${title}`);
  }
  return job;
}

const wedge = requireGroup("wedge");
const operations = requireGroup("operations");

export const servicesCopy = {
  kicker: "Services",
  headline: "Services",
  lede: "Start with a free 15-minute conversation. From there, an AI Opportunity Map shows what pays back first. After that, we build and run the automations that take work off your team. Pick what fits your business, and we'll show you where to begin.",
} as const;

export const servicesGetStarted = {
  heading: "How do we get started?",
  consult:
    "Want to talk it through in depth first? Book a paid 1-hour consult.",
} as const;

export const servicesSparkCopy = {
  kicker: "Private and local AI",
  headline: homeCopy.headline,
  lede: homeCopy.subhead,
  proof: homeCopy.proof,
  dataTitle: homeCopy.dataTitle,
  dataBody: homeCopy.dataBody,
} as const;

const voiceJob = requireJob(wedge, "Website chat + voice");
const followUpJob = requireJob(wedge, "Speed-to-lead + after-hours closer");
const bookingJob = requireJob(wedge, "Booking / appointment setting");
const adminJob = requireJob(operations, "Fractional AI operations team");

export const servicesSections = [
  {
    id: "opportunity-map",
    ...servicesNavItems[0],
    extra: `${mapValue.lede} ${site.offer.primary}`,
  },
  {
    id: "voice-agents",
    ...servicesNavItems[1],
    extra: voiceJob.body,
  },
  {
    id: "website-chat",
    ...servicesNavItems[2],
    extra: voiceJob.body,
  },
  {
    id: "follow-up",
    ...servicesNavItems[3],
    extra: followUpJob.body,
  },
  {
    id: "booking",
    ...servicesNavItems[4],
    extra: bookingJob.body,
  },
  {
    id: "admin",
    ...servicesNavItems[5],
    extra: adminJob.body,
  },
  {
    id: "marketing",
    ...servicesNavItems[6],
    extra: null,
  },
  {
    id: "advertising",
    ...servicesNavItems[7],
    extra: null,
  },
  {
    id: "private-local-ai",
    ...servicesNavItems[8],
    extra: null,
  },
] as const;

export function servicesItemListLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: servicesNavItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: item.label,
        description: item.description,
        provider: {
          "@type": "Organization",
          name: site.name,
        },
      },
    })),
  };
}

export function servicesBreadcrumbLd() {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: site.url,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Services",
        item: `${site.url}${SERVICES_PATH}`,
      },
    ],
  };
}
