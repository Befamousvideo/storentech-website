import type { Metadata } from "next";
import Link from "next/link";
import {
  PRIVACY_EMAIL_TBD,
  PUBLISH_DATE_TBD,
  RETENTION_PERIOD_TBD,
} from "@/lib/privacy-placeholders";
import { siteFallbackOgImages } from "@/lib/seo";

export const dynamic = "force-static";

const ogImages = siteFallbackOgImages();

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How StorenTech AI collects, uses, and protects information, including contact forms, calls, and SMS follow-up.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Privacy Policy · StorenTech AI",
    description:
      "How StorenTech AI collects, uses, and protects information, including contact forms, calls, and SMS follow-up.",
    url: "/privacy",
    images: ogImages,
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy · StorenTech AI",
    description:
      "How StorenTech AI collects, uses, and protects information, including contact forms, calls, and SMS follow-up.",
    images: ogImages,
  },
};

export default function PrivacyPage() {
  return (
    <>
      <header className="page-hero">
        <div className="wrap">
          <p className="kicker">Legal</p>
          <h1 className="legal-title">Privacy Policy</h1>
          <hr className="rule" />
          <p className="lede">
            Effective date: {PUBLISH_DATE_TBD}. This policy explains how
            StorenTech AI (“we,” “us”) handles information when you use this
            website or ask us to follow up.
          </p>
        </div>
      </header>

      <section className="section" style={{ paddingTop: "1.5rem" }}>
        <div className="wrap-narrow blog-prose">
          <h2>Who we are</h2>
          <p>
            StorenTech AI is an AI automation consulting firm based in Orange
            County, California. Our lead offer is the AI Opportunity Map.
            After the map, some clients
            choose an optional Build Plan. If you ask us to follow up, we may
            call, email, or, if you opt in, text you. Callbacks requested
            through the website chat are made by Vincent personally.
          </p>

          <h2>Information we collect</h2>
          <p>We collect only what we need to respond and to run the business:</p>
          <ul>
            <li>
              <strong>Contact form submissions.</strong> The site form asks for
              your name, email address, company, an optional phone number, and
              a short description of what is broken. If you use another request
              form we publish, we collect the fields you choose to send.
            </li>
            <li>
              <strong>Calls and texts.</strong> If you request a call or text,
              or you reach us by phone or SMS, we may collect the contact
              details you provide, the content of those conversations or
              messages, and notes needed to follow up or schedule.
            </li>
            {/* LEGAL REVIEW: website-chat collection copy. Do not treat as final. */}
            <li>
              <strong>Website chat.</strong> When you use the Ask a Question chat, we
              save the messages you type and the assistant&apos;s replies, the page you
              were on, the referring site if your browser sends one, any campaign tags
              already in the page address (such as utm_source), and a random session ID
              that your browser keeps for that visit so your messages stay together. We
              do not save your IP address, browser type, or device identifiers in the
              chat record, although our hosting provider and our spam-protection
              service may process your IP address to deliver the site and keep it
              secure. The chat is an AI assistant, not a person, and the text of your
              messages may be processed by an AI model provider to produce replies.
              Please do not enter sensitive information in the chat, such as health,
              financial account, government ID, or password details. If you request a
              callback, we also collect your name, phone number, email address,
              company, and a good day and time to reach you, and we attach the chat
              transcript to that request.
            </li>
            <li>
              <strong>Technical and usage data.</strong> Our hosting provider
              may record basic request logs, such as the page requested, time,
              and general browser or device information. We use Google
              Analytics and Vercel Analytics to understand site traffic.
              Google Analytics sets cookies. Vercel Analytics does not use cookies:
              Vercel derives a temporary visitor hash from incoming requests,
              which resets daily and does not track visitors across days or
              websites. You can opt out of Google Analytics with{" "}
              <a href="https://tools.google.com/dlpage/gaoptout">
                Google&apos;s browser add-on
              </a>{" "}
              or by blocking cookies. If your browser sends a Global Privacy
              Control signal, or you turn ad retargeting cookies off on{" "}
              <Link href="/privacy-choices">Your Privacy Choices</Link>, we
              do not load Google Analytics.
            </li>
            <li>
              <strong>Cookies.</strong> The site may use essential cookies or
              similar storage so pages and forms can function. Google
              Analytics also sets cookies. You can opt out with{" "}
              <a href="https://tools.google.com/dlpage/gaoptout">
                Google&apos;s browser add-on
              </a>{" "}
              or by blocking cookies.
            </li>
          </ul>

          <h2>Advertising and retargeting</h2>
          <p>
            Some of our ad landing pages (such as our law firm and contractor
            pages) use an advertising pixel from a connected-TV advertising
            partner. It sets cookies or similar identifiers so we can measure
            how our TV and online ads perform and show our ads to people who
            visited those pages. It does not collect what you type into our
            forms. Our homepage and this page do not use it. We honor Global
            Privacy Control signals. You can also turn ad retargeting cookies
            off on{" "}
            <Link href="/privacy-choices">Your Privacy Choices</Link>. You can
            block or delete these cookies in your browser settings, and you can
            opt out of interest-based ads through your browser or device ad
            settings. To ask us about your data, use our{" "}
            <Link href="/contact">contact form</Link>.
          </p>

          {/* LEGAL REVIEW: website chat transcript copy. Do not treat as final. */}
          <h2>Website chat transcripts</h2>
          <p>
            Ask a Question chats are saved even if you never leave a name or email.
            We store them in a database hosted by Neon and use them to review
            unanswered questions, improve the assistant&apos;s answers, and see where
            chats stop. Replies are produced with the help of an AI model that we
            reach through the Vercel AI Gateway, so the text of your messages may be
            sent to that model provider to generate a reply. We keep chat
            transcripts for {RETENTION_PERIOD_TBD} and then delete
            them. If you request a callback, the same transcript is sent with that
            request to our customer-relationship-management tool (HubSpot) and by
            email (through Resend) so we can follow up; those copies are kept as
            part of our contact records. We do not sell chat transcripts, share them
            for advertising, or publish them, and there is no public page that
            lists them.
          </p>

          <h2>How we use information</h2>
          <p>We use this information to:</p>
          <ul>
            <li>Reply to inquiries and schedule conversations</li>
            <li>
              Deliver consulting work you ask for, including the AI Opportunity
              Map and any later Build Plan
            </li>
            <li>
              Send appointment and service follow-ups by call or text when you
              have opted in
            </li>
            <li>Operate, secure, and improve this website</li>
            <li>Meet legal, accounting, and compliance duties</li>
          </ul>
          <p>We do not sell personal information.</p>

          <h2>Who we share it with</h2>
          <p>
            We share information with service providers who process it on our
            behalf — for example, website hosting (Vercel), form delivery, website
            analytics (Google Analytics and Vercel Analytics), and the
            communications providers we use to place or receive calls and send
            texts when you ask us to follow up. For Ask a Question, chat records
            are stored with Neon, messages may be processed by our AI model
            provider, and callback requests (your name, phone number, email address,
            company, preferred time, and the chat transcript) are sent to HubSpot
            and, by email, through Resend so we can follow up. Cloudflare Turnstile
            checks callback requests for spam and receives your IP address and
            browser information for that purpose. Those providers may use the
            information only to perform work for us.
          </p>
          <p>
            We may also disclose information if the law requires it, or to
            protect people, the business, or the public. We do not share
            personal information with third parties or affiliates for their
            own marketing.
          </p>

          <h2>SMS and text messaging</h2>
          <p>
            If you opt in, we may text you about appointments and service
            follow-up related to your request. Message frequency varies.
            Message and data rates may apply.
          </p>
          <p>
            Reply STOP to cancel. Reply HELP for help. You can also reach us
            through our{" "}
            <Link href="/contact">contact form</Link>.
          </p>
          <p>
            No mobile information will be shared with third parties or
            affiliates for marketing or promotional purposes. All the above
            categories exclude text messaging originator opt-in data and
            consent; this information will not be shared with any third
            parties.
          </p>

          <h2>How long we keep information</h2>
          <p>
            We keep information as long as we reasonably need it to reply,
            deliver services, resolve disputes, and meet legal duties. When we
            no longer need it, we delete it or reduce it so it no longer
            identifies you, unless the law requires a longer hold.
          </p>
          <p>
            Ask a Question chat transcripts are kept for {RETENTION_PERIOD_TBD} and then
            deleted. Callback requests, including the copy of the chat transcript in
            our CRM and email, are kept while we are following up with you and for{" "}
            {RETENTION_PERIOD_TBD} after our last contact, unless you ask us to delete them
            sooner or the law requires us to keep them longer.
          </p>

          <h2>Security</h2>
          <p>
            We use reasonable administrative and technical safeguards to
            protect information. No method of transmission or storage is
            completely secure, and we cannot guarantee absolute security.
          </p>

          <h2>Your rights</h2>
          <p>
            Depending on where you live, you may have the right to ask what
            personal information we hold, request a copy, ask us to correct
            it, or ask us to delete it, subject to legal exceptions. To make a
            request, use our <Link href="/contact">contact form</Link>. You can
            also email {PRIVACY_EMAIL_TBD} to make a request. Chat transcripts are
            not linked to your name unless you requested a callback, so we may ask
            for the approximate date, time, and content of your chat, or the details
            you gave in the callback form, to find your record. We
            will take reasonable steps to verify the request before we act.
          </p>

          <h3>California (CCPA / CPRA)</h3>
          <p>
            If you are a California resident, you have the right to know what
            personal information we collect and how we use and share it; to
            delete personal information we hold, with legal exceptions; to
            correct inaccurate personal information; to opt out of the sale or
            sharing of personal information (we do not sell or share personal
            information as those terms are defined under California law); to
            limit the use of sensitive personal information if we collect it
            for purposes that require that choice; and not to receive
            discriminatory treatment for exercising these rights.
          </p>
          <p>
            You may use the <Link href="/contact">contact form</Link> to
            exercise these rights, or have an authorized agent do so on your
            behalf. You can also email {PRIVACY_EMAIL_TBD} to make a request. Chat
            transcripts are not linked to your name unless you requested a callback,
            so we may ask for the approximate date, time, and content of your chat,
            or the details you gave in the callback form, to find your record. We
            will not require you to create an account to make a
            request.
          </p>

          <h2>Children’s privacy</h2>
          <p>
            This site and our services are for businesses and adults. We do
            not knowingly collect personal information from children. If you
            believe a child has submitted information to us, please use the{" "}
            <Link href="/contact">contact form</Link> and we will delete it.
          </p>

          <h2>Changes</h2>
          <p>
            We may update this policy from time to time. When we do, we will
            post the revised version on this page and update the effective
            date above. Continued use of the site after a change means you
            accept the updated policy.
          </p>

          <h2>How to contact us</h2>
          <p>
            Questions about this policy, or requests about your information,
            should go through our <Link href="/contact">contact form</Link>.
            StorenTech AI is based in Orange County, California.
          </p>
        </div>
      </section>
    </>
  );
}
