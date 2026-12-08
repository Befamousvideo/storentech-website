import type { Metadata } from "next";
import { IntakeLink } from "@/components/IntakeLink";
import { InterviewLink } from "@/components/InterviewLink";
import { MapValueCard } from "@/components/MapValueCard";
import { StructuredData } from "@/components/StructuredData";
import {
  HOME_META_DESCRIPTION,
  HOME_META_TITLE,
  homeCopy,
  homeHero,
} from "@/lib/home";
import { organizationLd } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: HOME_META_TITLE },
  description: HOME_META_DESCRIPTION,
  openGraph: {
    title: HOME_META_TITLE,
    description: HOME_META_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_META_TITLE,
    description: HOME_META_DESCRIPTION,
  },
};

export default function HomePage() {
  return (
    <>
      <StructuredData data={organizationLd({ description: HOME_META_DESCRIPTION })} />

      <section className="hero">
        <div className="wrap">
          <div className="hero-home">
            <h1 className="service-title">{homeHero.headline}</h1>
            <p className="lede">{homeHero.siLede}</p>
            <hr className="rule" />
            <p className="lede">{site.offer.primary}</p>
            <p className="lede">{homeHero.who}</p>
            <p className="lede">{homeHero.how}</p>
            <p className="lede">{homeHero.next}</p>
            <MapValueCard />
            <div className="btn-row" style={{ marginTop: "0.4rem" }}>
              <InterviewLink className="btn btn-solid">
                {site.offer.interviewCta}
              </InterviewLink>
              <IntakeLink className="btn">{site.offer.bookingCta}</IntakeLink>
            </div>
          </div>
        </div>
      </section>

      <section className="section home-pillar" id="costs">
        <div className="wrap">
          <h2>{homeCopy.costTitle}</h2>
          <p className="lede">{homeCopy.costBody}</p>
        </div>
      </section>

      <section className="section section-tan home-pillar" id="security">
        <div className="wrap">
          <h2>{homeCopy.securityTitle}</h2>
          <p className="lede">{homeCopy.securityBody}</p>
        </div>
      </section>

      <section className="home-productivity" id="productivity">
        <div className="wrap">
          <h2>{homeCopy.productivityTitle}</h2>
          <p>{homeCopy.productivityBody}</p>
          <p className="home-footnote">{homeCopy.productivityFootnote}</p>
        </div>
      </section>

      <section className="section cta-band home-cta">
        <div className="wrap">
          <div className="btn-row">
            <InterviewLink className="btn btn-solid">
              {site.offer.interviewCta}
            </InterviewLink>
            <IntakeLink className="btn">{site.offer.bookingCta}</IntakeLink>
          </div>
        </div>
      </section>
    </>
  );
}
