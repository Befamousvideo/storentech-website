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
  headline: "AI automation services for small businesses",
  lede: "StorenTech AI builds and runs AI automations for small businesses in Orange County, California: voice agents, website chat, follow-up, booking, admin, marketing and advertising. Everything starts with an AI Opportunity Map, so you build what pays back first. After that, we build and run the automations that take work off your team. Pick what fits your business, and we'll show you where to begin.",
} as const;

export const servicesStartHere = {
  heading: "Where should you start? The AI Opportunity Map",
} as const;

export const servicesAutomateHeading =
  "What can StorenTech AI automate for your business?";
export const servicesGetFoundHeading =
  "How can StorenTech AI help you get found and get customers?";
export const servicesPrivateHeading = "What is private and local AI?";
export const servicesQuestionsHeading = "Common questions";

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
    group: "start",
    heading: servicesStartHere.heading,
    ...servicesNavItems[0],
    extra: `${mapValue.lede} ${site.offer.primary}`,
  },
  {
    id: "voice-agents",
    group: "automate",
    heading: servicesNavItems[1].label,
    ...servicesNavItems[1],
    extra: voiceJob.body,
  },
  {
    id: "website-chat",
    group: "automate",
    heading: servicesNavItems[2].label,
    ...servicesNavItems[2],
    extra: voiceJob.body,
  },
  {
    id: "follow-up",
    group: "automate",
    heading: servicesNavItems[3].label,
    ...servicesNavItems[3],
    extra: followUpJob.body,
  },
  {
    id: "booking",
    group: "automate",
    heading: servicesNavItems[4].label,
    ...servicesNavItems[4],
    extra: bookingJob.body,
  },
  {
    id: "admin",
    group: "automate",
    heading: servicesNavItems[5].label,
    ...servicesNavItems[5],
    extra: adminJob.body,
  },
  {
    id: "marketing",
    group: "get-found",
    heading: servicesNavItems[6].label,
    ...servicesNavItems[6],
    extra: null,
  },
  {
    id: "advertising",
    group: "get-found",
    heading: servicesNavItems[7].label,
    ...servicesNavItems[7],
    extra: null,
  },
  {
    id: "private-local-ai",
    group: "private",
    heading: servicesPrivateHeading,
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
