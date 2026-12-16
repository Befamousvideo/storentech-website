import type { Metadata } from "next";
import Link from "next/link";
import { AdRetargetingToggle } from "@/components/AdRetargetingToggle";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Your Privacy Choices",
  description:
    "Turn ad retargeting cookies on or off for StorenTech AI ad landing pages.",
  alternates: { canonical: "/privacy-choices" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Your Privacy Choices · StorenTech AI",
    description:
      "Turn ad retargeting cookies on or off for StorenTech AI ad landing pages.",
    url: "/privacy-choices",
  },
  twitter: {
    card: "summary",
    title: "Your Privacy Choices · StorenTech AI",
    description:
      "Turn ad retargeting cookies on or off for StorenTech AI ad landing pages.",
  },
};

export default function PrivacyChoicesPage() {
  return (
    <>
      <header className="page-hero">
        <div className="wrap">
          <p className="kicker">Legal</p>
          <h1 className="legal-title">Your Privacy Choices</h1>
          <hr className="rule" />
          <p className="lede">
            Do Not Sell or Share My Personal Information. Use this page to turn
            ad retargeting cookies on or off.
          </p>
        </div>
      </header>

      <section className="section" style={{ paddingTop: "1.5rem" }}>
        <div className="wrap-narrow blog-prose">
          <p>
            Some of our law firm and contractor ad landing pages load an
            advertising pixel from The Trade Desk, a connected-TV and online
            advertising partner. Under California law, that may be a
            &quot;sale&quot; or &quot;sharing&quot; of personal information for
            cross-context behavioral advertising. The pixel is on by default on
            those pages. Use the switch below to turn ad retargeting cookies off.
            They also stay off, and Google Analytics does not load, if your
            browser sends a Global Privacy Control signal, which we treat as an
            opt-out request. You can also email{" "}
            <a href="mailto:vincent@storentech.com">vincent@storentech.com</a> to
            opt out.
          </p>
          <AdRetargetingToggle />
          <p>
            This choice is stored in your browser, so clearing cookies and site
            data resets it. More detail is on our{" "}
            <Link href="/privacy">Privacy Policy</Link>. To ask us about your
            data, use our <Link href="/contact">contact form</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
