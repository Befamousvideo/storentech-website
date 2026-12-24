import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { IntakeLink } from "@/components/IntakeLink";
import { InterviewLink } from "@/components/InterviewLink";
import { SarahContact } from "@/components/SarahContact";
import { nav, offer, site } from "@/lib/site";

export function Footer({
  quiet = false,
  demo = false,
}: {
  quiet?: boolean;
  demo?: boolean;
}) {
  if (demo) {
    return (
      <footer className="site-footer postcard-demo-footer">
        <div className="wrap">
          <p>
            © 2026 StorenTech AI. All rights reserved. Orange County, California.
            This demo page was made for your business and does not imply
            endorsement.{" "}
            <Link href="/privacy">Privacy Policy</Link>
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="logo" aria-label="StorenTech AI">
              <BrandLogo />
            </Link>
            <p>Full-service AI agency in {site.location.kicker}.</p>
          </div>
          <nav className="footer-nav" aria-label="Footer">
            {nav.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
            {quiet ? null : (
              <InterviewLink>{offer.interviewCta}</InterviewLink>
            )}
            {quiet ? null : <IntakeLink>{offer.bookingCta}</IntakeLink>}
          </nav>
          <div className="footer-contact">
            <div>{site.location.kicker}</div>
            {quiet ? null : (
              <SarahContact
                className="sarah-contact"
                primaryClassName="sarah-contact-primary"
                secondaryClassName="sarah-contact-secondary"
              />
            )}
            {quiet ? null : <Link href="/contact">Write us</Link>}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 {site.name}. All rights reserved.</span>
          <nav className="footer-legal" aria-label="Legal">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/privacy-choices">Your Privacy Choices</Link>
            <Link href="/privacy-choices">
              Do Not Sell or Share My Personal Information
            </Link>
            <Link href="/terms">Terms of Service</Link>
          </nav>
          <span>Orange County, California</span>
        </div>
      </div>
    </footer>
  );
}
