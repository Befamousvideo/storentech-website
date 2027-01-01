import { trackEvent } from "@/lib/analytics";

export function trackDemoPageView(slug: string) {
  trackEvent("demo_page_view", { slug });
}

export function trackDemoCallStart(slug: string) {
  trackEvent("demo_call_start", { slug });
}

export function trackDemoCallEnd(slug: string, durationSeconds: number) {
  trackEvent("demo_call_end", {
    slug,
    duration: Math.max(0, Math.round(durationSeconds)),
  });
}
