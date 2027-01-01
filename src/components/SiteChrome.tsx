"use client";

import { usePathname } from "next/navigation";
import { FaqHelper } from "@/components/FaqHelper";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { isAdLandingPath } from "@/lib/ad-landing-routes";
import { isForPreviewPath } from "@/lib/for-pages";

function hideJsonLd(pathname: string) {
  return (
    pathname === "/" ||
    pathname === "/privacy" ||
    pathname === "/privacy-choices" ||
    pathname === "/terms" ||
    isAdLandingPath(pathname) ||
    isForPreviewPath(pathname)
  );
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const quiet = isForPreviewPath(pathname);
  const bookingCtaOnly = pathname === "/" || pathname === "/services";

  return (
    <>
      {hideJsonLd(pathname) ? null : <JsonLd />}
      <Header quiet={quiet} />
      <main id="main">{children}</main>
      <Footer quiet={quiet} bookingCtaOnly={bookingCtaOnly} />
      {quiet ? null : <FaqHelper bookingCtaOnly={bookingCtaOnly} />}
    </>
  );
}
