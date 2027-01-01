import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { PAY_HOSTS } from "@/lib/pay-hosts";

function requestHosts(request: NextRequest) {
  const raw = [
    request.headers.get("x-forwarded-host"),
    request.headers.get("host"),
    request.nextUrl.hostname,
  ];
  return raw.flatMap((value) =>
    (value ?? "")
      .split(",")
      .map((part) => part.trim().split(":")[0]?.toLowerCase() ?? "")
      .filter(Boolean),
  );
}

function isPayHost(request: NextRequest) {
  const allowed = PAY_HOSTS as readonly string[];
  return requestHosts(request).some((host) => allowed.includes(host));
}

function isPayPath(pathname: string) {
  return pathname === "/pay" || pathname.startsWith("/pay/");
}

function isInterviewPath(pathname: string) {
  return (
    pathname === "/ceo" ||
    pathname.startsWith("/ceo/") ||
    pathname === "/cfo" ||
    pathname.startsWith("/cfo/") ||
    pathname === "/ops" ||
    pathname.startsWith("/ops/")
  );
}

function isRedoPath(pathname: string) {
  return pathname === "/redo" || pathname.startsWith("/redo/");
}

const OPPORTUNITY_ALIASES = new Set([
  "/opportunity/",
  "/ai-opportunity-map",
  "/ai-opportunity-map/",
  "/map",
  "/map/",
  "/roia",
  "/roia/",
]);

const MAP_PROMPT_PATH = "/ai-map-prompt";

function isOpportunityAlias(pathname: string) {
  return OPPORTUNITY_ALIASES.has(pathname);
}

function isLegacyFreeAiMapPath(pathname: string) {
  return pathname === "/free-ai-map" || pathname.startsWith("/free-ai-map/");
}

function opportunityRedirect(request: NextRequest) {
  const dest = isPayHost(request)
    ? new URL("https://www.storentechai.com/opportunity")
    : new URL("/opportunity", request.nextUrl);
  dest.search = request.nextUrl.search;
  return NextResponse.redirect(dest, 301);
}

function mapPromptRedirect(request: NextRequest) {
  const dest = isPayHost(request)
    ? new URL(`https://www.storentechai.com${MAP_PROMPT_PATH}`)
    : new URL(MAP_PROMPT_PATH, request.nextUrl);
  dest.search = request.nextUrl.search;
  return NextResponse.redirect(dest, 301);
}

function isAssetPath(pathname: string) {
  return (
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    /\.(?:avif|css|gif|ico|jpe?g|js|map|png|svg|txt|webp|woff2?|xml)$/i.test(
      pathname,
    )
  );
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Beat Next.js trailing-slash 308s and the pay-host catch-all so
  // each alias is a single 301, query string kept.
  if (isOpportunityAlias(pathname)) {
    return opportunityRedirect(request);
  }
  if (isLegacyFreeAiMapPath(pathname)) {
    return mapPromptRedirect(request);
  }

  // Must run before the pay-host homepage catch-all below.
  if (isInterviewPath(pathname) || isRedoPath(pathname)) {
    return NextResponse.redirect("https://www.storentechai.com/", 308);
  }

  if (isAssetPath(pathname)) {
    return NextResponse.next();
  }

  if (isPayHost(request) || isPayPath(pathname)) {
    return NextResponse.redirect("https://www.storentechai.com/", 307);
  }

  // QR codes print /for/<slug> with no trailing slash. skipTrailingSlashRedirect
  // is on, so send /for/<slug>/ to that exact path instead of 404ing.
  const forSlash = pathname.match(/^\/for\/([^/]+)\/$/);
  if (forSlash) {
    const dest = new URL(`/for/${forSlash[1]}`, request.nextUrl);
    dest.search = request.nextUrl.search;
    return NextResponse.redirect(dest, 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
