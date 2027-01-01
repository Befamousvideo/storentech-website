import type { Metadata } from "next";
import Link from "next/link";
import { IntakeLink } from "@/components/IntakeLink";
import { SarahContact } from "@/components/SarahContact";
import { StructuredData } from "@/components/StructuredData";
import {
  HOME_META_DESCRIPTION,
  HOME_META_TITLE,
  homeBridge,
  homeFinalCta,
  homeHero,
  homeHowItWorks,
  homeMapValue,
  homeServicesBand,
  homeCosts,
  homePeople,
  homeWhatWeAutomate,
  homeWhoWeHelp,
} from "@/lib/home";
import { SERVICES_PATH } from "@/lib/services";
import { professionalServiceLd } from "@/lib/seo";
import { site } from "@/lib/site";
import { siteFaqPageLd, siteFaqs } from "@/lib/site-faqs";

export const metadata: Metadata = {
  title: { absolute: HOME_META_TITLE },
  description: HOME_META_DESCRIPTION,
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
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

function HomeCtas() {
  return (
    <div className="btn-row">
      <IntakeLink className="btn btn-solid">{site.offer.bookingCta}</IntakeLink>
    </div>
  );
}

function HomeHeroSubhead() {
  return (
    <p className="lede">
      StorenTech AI is an AI automation company in Orange County, California. We
      build voice agents, website chat, follow-up and booking automations for
      small businesses, and every client starts with an{" "}
      <Link href="/opportunity">AI Opportunity Map</Link>. StorenTech AI starts
      every client with an{" "}
      <Link href="/opportunity">AI Opportunity Map</Link>. It&apos;s a paid,
      comprehensive deep-dive report on how your business runs today. It shows
      where calls, follow-ups and admin work slip, which automations pay back
      first, and gives you a Build Plan you keep. {site.offer.priceLine}
    </p>
  );
}

function HomeCostsBody() {
  const [before, after] = homeCosts.body.split(homeCosts.mapLinkLabel);
  return (
    <p className="lede">
      {before}
      <Link href={homeCosts.mapHref}>{homeCosts.mapLinkLabel}</Link>
      {after}
    </p>
  );
}

export default function HomePage() {
  return (
    <>
      <StructuredData data={professionalServiceLd()} />
      <StructuredData data={siteFaqPageLd(siteFaqs)} />

      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="kicker">{homeHero.kicker}</p>
            <h1 className="home-headline">{homeHero.headline}</h1>
            <HomeHeroSubhead />
            <div className="btn-row" style={{ marginTop: "1.5rem" }}>
              <IntakeLink className="btn btn-solid">
                {site.offer.bookingCta}
              </IntakeLink>
            </div>
            <p className="home-text-link">
              <Link href={SERVICES_PATH}>{homeHero.servicesLink}</Link>
            </p>
          </div>

          <aside className="demo-card" aria-label="Talk to Sarah">
            <p className="kicker">{homeHero.sarahKicker}</p>
            <SarahContact
              className="sarah-contact"
              primaryClassName="sarah-contact-primary"
              secondaryClassName="sarah-contact-secondary"
              secondary={homeHero.sarahSecondary}
            />
            <p className="hero-panel-meta">{site.location.full}</p>
          </aside>
        </div>
      </section>

      {homeWhatWeAutomate.map((section, index) => (
        <section
          className={`section home-pillar${index % 2 === 1 ? " section-tan" : ""}`}
          id={section.id}
          key={section.id}
        >
          <div className="wrap">
            <h2>{section.title}</h2>
            {"tagline" in section ? (
              <p className="home-pillar-tagline">{section.tagline}</p>
            ) : null}
            <p className="lede">{section.body}</p>
            {"link" in section ? (
              <p className="home-text-link">
                <Link href={section.link.href}>{section.link.label}</Link>
              </p>
            ) : null}
          </div>
        </section>
      ))}

      <section className="section section-tan" id="map-bridge">
        <div className="wrap">
          <p className="lede">
            {homeBridge.before}
            <Link href={homeBridge.href}>{homeBridge.linkLabel}</Link>
            {homeBridge.after}
          </p>
        </div>
      </section>

      <section className="section" id="map-value">
        <div className="wrap">
          <h2>{homeMapValue.heading}</h2>
          <ul className="home-map-list">
            {homeMapValue.bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="home-text-link">
            <Link href={homeMapValue.link.href}>{homeMapValue.link.label}</Link>
          </p>
          <p className="lede">
            <Link href="/about">StorenTech AI</Link> is based in Orange County,
            California. Your people stay in the loop on everything we build.
          </p>
        </div>
      </section>

      <section className="section section-tan" id="how-it-works">
        <div className="wrap">
          <h2>{homeHowItWorks.heading}</h2>
          <div className="engagement">
            {homeHowItWorks.steps.map((step) => (
              <article className="engagement-row" key={step.n}>
                <div className="n">{step.n}</div>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section home-pillar" id={homePeople.id}>
        <div className="wrap">
          <h2>{homePeople.title}</h2>
          <p className="lede">{homePeople.body}</p>
        </div>
      </section>

      <section className="section home-pillar section-tan" id={homeCosts.id}>
        <div className="wrap">
          <h2>{homeCosts.title}</h2>
          <HomeCostsBody />
        </div>
      </section>

      <section className="section" id="who-we-help">
        <div className="wrap">
          <h2>{homeWhoWeHelp.heading}</h2>
          <p className="lede">{homeWhoWeHelp.line}</p>
          <div className="pill-row">
            {homeWhoWeHelp.pills.map((pill) =>
              "href" in pill && pill.href ? (
                <Link className="pill" href={pill.href} key={pill.label}>
                  {pill.label}
                </Link>
              ) : (
                <span className="pill" key={pill.label}>
                  {pill.label}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="section section-tan" id="see-services">
        <div className="wrap">
          <h2>{homeServicesBand.heading}</h2>
          <p className="lede">{homeServicesBand.line}</p>
          <p className="lede">{homeServicesBand.browse}</p>
          <p className="home-text-link">
            <Link href={SERVICES_PATH}>{homeServicesBand.link}</Link>
          </p>
        </div>
      </section>

      <section className="section" id="questions">
        <div className="wrap">
          <h2>Common questions</h2>
          <div className="site-faq">
            {siteFaqs.map((item) => (
              <article className="faq-item" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tan cta-band home-cta">
        <div className="wrap">
          <h2>{homeFinalCta.heading}</h2>
          <p className="lede">{homeFinalCta.body}</p>
          <HomeCtas />
          <p className="home-text-link">
            <Link href={SERVICES_PATH}>{homeHero.servicesLink}</Link>
          </p>
        </div>
      </section>
    </>
  );
}
