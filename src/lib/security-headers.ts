/**
 * Site-wide browser security headers for next.config.ts.
 *
 * Origins were audited from this branch plus open PRs that land on it:
 * - GA4 gtag.js (GoogleAnalytics) — production only
 * - Vercel Analytics + Speed Insights (layout)
 * - AdPixel loader on consented ad landings (js.adsrvr.org / insight.adsrvr.org)
 * - Cloudflare Turnstile (open PR; challenges.cloudflare.com)
 * - Local next/font files; self-hosted mp4s (contractors / voice-agent blog)
 *
 * Not loaded here, so not in CSP: Bunny (iframe.mediadelivery.net / *.b-cdn.net)
 * is a draft PR only; onb1-demo.vercel.app and calendar.app.google are <a>
 * navigations, not scripts/frames/fetches; FAQ helper is in-process; Vapi and
 * other voice/chat widgets are not on this site.
 */
export const GLOBAL_SECURITY_HEADERS_SOURCE = "/:path*" as const;

const CONTENT_SECURITY_POLICY_REPORT_ONLY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  // Next.js inline runtime + hydration; wasm for Next/webpack.
  // googletagmanager: GA4 gtag.js. va.vercel-scripts: Analytics/Speed Insights.
  // js.adsrvr.org: AdPixel loader. challenges.cloudflare.com: Turnstile.
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com https://va.vercel-scripts.com https://js.adsrvr.org https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com https://*.adsrvr.org https://challenges.cloudflare.com",
  "font-src 'self' data:",
  // 'self' covers /api/*, /_vercel/insights, /_vercel/speed-insights.
  "connect-src 'self' https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.google.com https://vitals.vercel-insights.com https://va.vercel-insights.com https://*.adsrvr.org https://challenges.cloudflare.com",
  "frame-src https://challenges.cloudflare.com https://*.adsrvr.org",
  "media-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
].join("; ");

export const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Content-Security-Policy-Report-Only",
    value: CONTENT_SECURITY_POLICY_REPORT_ONLY,
  },
] as const;

export const CONTENT_SECURITY_POLICY_REPORT_ONLY_VALUE =
  CONTENT_SECURITY_POLICY_REPORT_ONLY;
