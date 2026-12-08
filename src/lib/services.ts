import { homeCopy } from "@/lib/home";
import { site, workGroups, type WorkGroup } from "@/lib/site";

export const SERVICES_PATH = "/services" as const;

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
const growth = requireGroup("growth");

export const servicesCopy = {
  kicker: "Services",
  headline: "Pay for the map. Then the Build Plan.",
  lede: site.offer.services,
} as const;

export const servicesMapCopy = {
  kicker: "The map",
  headline: site.offer.primaryTitle,
  lede: site.offer.primary,
} as const;

export const servicesSparkCopy = {
  kicker: "Spark local AI",
  headline: homeCopy.headline,
  lede: homeCopy.subhead,
  proof: homeCopy.proof,
  dataTitle: homeCopy.dataTitle,
  dataBody: homeCopy.dataBody,
} as const;

export const servicesAdvertising = {
  kicker: "Advertising",
  ...requireJob(growth, "CTV / OTT creative + media"),
} as const;

export const servicesMarketing = {
  kicker: "Marketing",
  ...requireJob(growth, "AI content + distribution"),
} as const;

export const servicesAutomation = {
  kicker: "Automation",
  headline: "Build Plan",
  lede: site.offer.later,
  jobs: [
    requireJob(wedge, "Speed-to-lead + after-hours closer"),
    requireJob(wedge, "Website chat + voice"),
    requireJob(wedge, "Booking / appointment setting"),
    requireJob(operations, "Fractional AI operations team"),
    requireJob(growth, "Implementation studio"),
  ],
} as const;

export const SERVICES_META_TITLE = servicesCopy.kicker;
export const SERVICES_META_DESCRIPTION = `${homeCopy.subhead.slice(0, homeCopy.subhead.indexOf(".") + 1)} ${site.offer.services}`;
