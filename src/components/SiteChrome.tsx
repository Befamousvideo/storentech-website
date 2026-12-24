"use client";

import { usePathname } from "next/navigation";
import { FaqHelper } from "@/components/FaqHelper";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { isAdLandingPath } from "@/lib/ad-landing-routes";
import { isDemoProspectPath } from "@/lib/demo/prospects";
import { isForPreviewPath } from "@/lib/for-pages";

function hideJsonLd(pathname: string) {
  return (
    pathname === "/" ||
    pathname === "/privacy" ||
    pathname === "/privacy-choices" ||
    pathname === "/terms" ||
    isAdLandingPath(pathname) ||
    isForPreviewPath(pathname) ||
    isDemoProspectPath(pathname)
  );
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "";
  const quiet = isForPreviewPath(pathname);
  const demo = isDemoProspectPath(pathname);

  return (
    <>
      {hideJsonLd(pathname) ? null : <JsonLd />}
      <Header quiet={quiet} markOnly={demo} />
      <main id="main">{children}</main>
      <Footer quiet={quiet} demo={demo} />
      {quiet || demo ? null : <FaqHelper />}
    </>
  );
}
