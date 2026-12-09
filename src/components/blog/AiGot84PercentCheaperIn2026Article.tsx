import Link from "next/link";
import type { BlogPost } from "@/lib/blog";
import { BOOKING_CTA_HREF } from "@/lib/site";

const OPENROUTER_REPORT_URL = "https://openrouter.ai/state-of-ai/2026";
export const BUNNY_STREAM_EMBED_SRC =
  "https://iframe.mediadelivery.net/embed/776621/edd68228-4db2-4de2-8c5f-463ab01fc155?autoplay=false";
const BUNNY_STREAM_EMBED_TITLE =
  "Video: AI got 84% cheaper in 2026, and what that means for your business";

export function AiGot84PercentCheaperIn2026Article({
  post,
}: {
  post: BlogPost;
}) {
  return (
    <article className="blog-article">
      <header className="page-hero blog-hero">
        <div className="wrap-narrow">
          <p className="kicker">
            <Link href="/blog">Blog</Link>
          </p>
          <h1>{post.title}</h1>
          <hr className="rule" />
        </div>
      </header>

      <div className="wrap-narrow blog-prose">
        <div className="blog-lead">
          <p>
            If you looked at an AI idea for your business in January and
            decided it cost too much, look again. The price moved a lot this
            year.
          </p>
          <p>
            <strong>The short answer:</strong> OpenRouter&apos;s State of AI
            2026 report says a million paid tokens cost users an average of
            $0.88 in the first full week of January 2026. By the week of
            November 23, the same million tokens cost $0.14, a drop of 84%
            (Fig. V.1). Tokens are the small pieces of text an AI reads and
            writes, so a lower price per token means the same AI work costs
            less than it did at the start of the year.
          </p>
        </div>

        <section className="blog-video-section" aria-labelledby="video-heading">
          <h2 id="video-heading">Video</h2>
          <div className="blog-video-embed">
            <iframe
              src={BUNNY_STREAM_EMBED_SRC}
              title={BUNNY_STREAM_EMBED_TITLE}
              allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer"
              {...{ playsInline: true }}
            />
          </div>
        </section>

        <h2>Where the 84% comes from</h2>
        <p>
          OpenRouter is a service that lets developers and companies use AI
          models from many labs through one connection. Its report covers 3.13
          quadrillion tokens and 209 billion requests from December 2025
          through November 2026.
        </p>
        <p>
          The people in that data are developers, AI startups and large
          organizations. It is not a study of small businesses. Read it as a
          look at what companies using AI are paying, not as a price list for
          your business. The report also says it plainly: &quot;OpenRouter
          isn&apos;t the whole market.&quot;
        </p>

        <h2>What happened to the price</h2>
        <p>
          The report states it this way: &quot;In the first full week of
          January 2026, a million paid tokens on OpenRouter cost users an
          average of $0.88. By the week of November 23, that same million
          tokens cost $0.14, a drop of 84%.&quot; (Part V, Fig. V.1)
        </p>
        <p>
          It did not fall in a straight line. Per the report, prices
          &quot;hovered between $0.60 and $0.80 through the spring, then broke
          sharply downward in mid-summer, falling from $0.57 in the week of
          July 13 to $0.28 by early September before grinding down to $0.14
          by late November.&quot;
        </p>

        <h2>Why it got cheaper</h2>
        <p>
          You might guess that AI labs simply cut their prices. The report
          says that was not the main story. Three changes in how AI was used
          did &quot;almost all of the work&quot; (Fig. V.2):
        </p>
        <ul>
          <li>
            <strong>Prompt caching: 33 percentage points of the decline.</strong>{" "}
            The cached share of paid input jumped from 28% to 85%. In plain
            words, the AI stopped paying full price to re-read text it had
            already seen.
          </li>
          <li>
            <strong>Traffic moving to open-weight models: 28 points.</strong>{" "}
            These are models whose weights are published. The report notes
            open-weight models started out much cheaper.
          </li>
          <li>
            <strong>A more input-heavy mix: 16 points.</strong> More of the
            work was reading text than writing it, and reading is cheaper.
          </li>
        </ul>
        <p>
          Newer models launching at lower prices &quot;shaved just 3 points
          off the total.&quot;
        </p>

        <h2>What everyday work costs now</h2>
        <p>
          The report also looked at price by type of work (Fig. V.9).
          &quot;Most high-volume text work clusters in a tight band between
          $0.07 and $0.28 per million tokens.&quot; Examples it gives:
        </p>
        <ul>
          <li>
            Classification and tagging, the second largest task at 16% of
            classified tokens, averaged $0.10.
          </li>
          <li>
            Software implementation, the largest task at 18%, averaged $0.15.
          </li>
          <li>Debugging averaged $0.12.</li>
        </ul>
        <p>
          In plain terms, classification and tagging is sorting and labeling
          things, like incoming messages or documents. That is our reading of
          the term, not the report&apos;s wording.
        </p>
        <p>
          Pictures, video and audio are a different story. The report lists
          image generation at $3.15 per million tokens and video generation
          at $6.32. Media &quot;accounted for 12% of classified spend despite
          generating barely 1% of tokens.&quot;
        </p>

        <h2>A lower price does not shrink your bill on its own</h2>
        <p>
          Here is the catch. From early January to late November, the report
          says paid tokens grew 52×, price per token fell 84%, and total paid
          spend climbed 8.4× (Fig. V.11). When AI gets cheaper, companies
          find more jobs to hand it. The report calls the first nine months
          of 2026 &quot;a textbook case of the Jevons paradox&quot;: as
          prices fell, people used more.
        </p>
        <p>
          So cheaper AI does not mean a smaller bill. It means each job costs
          less, and you choose how many jobs to run.
        </p>

        <h2>What to check in your business</h2>
        <p>
          This part is our view, not a finding from the report. Jobs that did
          not pay off in January may be worth pricing again if they are
          repetitive and mostly text:
        </p>
        <ul>
          <li>Sorting incoming emails, forms or requests</li>
          <li>Tagging and filing documents</li>
          <li>Drafting a first reply for a person to review</li>
          <li>Summarizing notes or call logs after the fact</li>
          <li>
            Answering the same customer questions again and again
          </li>
        </ul>
        <p>
          For each one, write down how often it happens, how long it takes a
          person, and what a mistake would cost. Start with a job where a
          person can check the result.
        </p>

        <h2>What the report does not tell you</h2>
        <ul>
          <li>
            It covers one platform, OpenRouter, through November 30, 2026.
          </li>
          <li>
            The $0.14 figure is an average across all paid use on that
            platform. Your cost depends on the tools and models you pick.
          </li>
          <li>
            It has no small-business segment, so no figure here is a
            small-business number.
          </li>
        </ul>

        <section className="blog-faq" aria-labelledby="faq-heading">
          <h2 id="faq-heading">Quick answers</h2>
          {post.faqs.map((item) => (
            <div className="faq-item" key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </div>
          ))}
        </section>

        <h2>Find the jobs worth automating</h2>
        <p>
          The AI Opportunity Map from StorenTech AI shows which jobs in your
          business are worth automating now, and which are not.{" "}
          <Link href="/opportunity">AI Opportunity Maps</Link> start at
          $1,000.{" "}
          <a
            href={BOOKING_CTA_HREF}
            target="_blank"
            rel="noopener noreferrer"
          >
            Book a call
          </a>
          .
        </p>
        <p>
          <em>
            Data: OpenRouter, State of AI 2026 (published December 2026, data
            through 2026-11-30),{" "}
            <a
              href={OPENROUTER_REPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {OPENROUTER_REPORT_URL}
            </a>
            .
          </em>
        </p>

        <section className="blog-cta">
          <div className="btn-row">
            <Link className="btn btn-solid" href="/opportunity">
              Start your AI Opportunity Map
            </Link>
            <a
              className="btn"
              href={BOOKING_CTA_HREF}
              target="_blank"
              rel="noopener noreferrer"
            >
              Book a call
            </a>
          </div>
        </section>
      </div>
    </article>
  );
}
