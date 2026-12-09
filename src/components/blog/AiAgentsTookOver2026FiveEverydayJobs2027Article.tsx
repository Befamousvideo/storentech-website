import Link from "next/link";
import type { BlogPost } from "@/lib/blog";
import { BOOKING_CTA_HREF } from "@/lib/site";

const OPENROUTER_REPORT_URL = "https://openrouter.ai/state-of-ai/2026";

export function AiAgentsTookOver2026FiveEverydayJobs2027Article({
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
            Think about the jobs in your business that people do over and
            over: chase the quote, sort the inbox, get the file ready before
            the appointment. In 2026, that kind of multi-step work is exactly
            what AI learned to do on its own.
          </p>
          <p>
            <strong>The short answer:</strong> OpenRouter&apos;s State of AI
            2026 report says &quot;79% of tokens came from agentic API keys
            in Nov&quot; (Part III), up from 19% in December 2025. An agent
            is an AI that works through a task in many steps, using tools
            along the way, instead of answering one question and stopping.
            Below are five everyday jobs where that approach could help in
            2027.
          </p>
        </div>

        <h2>What the report found</h2>
        <p>
          OpenRouter is a service that lets developers and companies use AI
          models from many labs through one connection. Its figures describe
          companies using AI on that platform. They are not small-business
          numbers, and the report has no small-business segment.
        </p>
        <p>Here is what it says about agents:</p>
        <ul>
          <li>
            <strong>The crossover.</strong> &quot;February 6 may hold a
            special place in the history of AI: the first day agents used
            more tokens than humans.&quot; (Fig. III.1)
          </li>
          <li>
            <strong>The gap now.</strong> The agent-to-human token gap
            &quot;surged forward in the fall, reaching 8.3× in the week of
            November 23.&quot; (Fig. III.1)
          </li>
          <li>
            <strong>The share.</strong> &quot;By November, agentic API keys
            were sending 79% of tokens, up from 19% in December 2025.&quot;
            (Part I)
          </li>
          <li>
            <strong>Spend.</strong> Agentic keys accounted for 79% of tokens
            and 54% of spend in November, &quot;all while making just 21% of
            request generations.&quot; (Fig. III.3)
          </li>
        </ul>

        <h2>What is an AI agent?</h2>
        <p>
          The report describes the difference this way: agents &quot;will
          often call a model many times to finish one task, employing a
          number of different tools along the way.&quot; Someone typing into
          a chat window asks a question and gets an answer.
        </p>
        <p>
          The numbers show how different the two behave. In October,
          &quot;agentic keys averaged 112 turns per conversation, compared
          with 6 for human keys. They used a tool in 80% of requests,
          compared with 1% for human keys.&quot; (Fig. III.2)
        </p>
        <p>
          In plain words: a chat is a question and an answer. An agent is
          closer to a helper who takes a job, uses several tools to do it,
          and moves on to the next step.
        </p>
        <p>
          One caution from the report: the labels &quot;describe how a key
          behaves, not specifically who or what is behind it. A person could
          be closely supervising an agentic key, for example.&quot; Also,
          agents are especially common in software work, so much of this
          growth is coding. The five jobs below are our view of where the
          same approach carries over, not findings from the report.
        </p>

        <h2>5 everyday jobs an agent can handle in 2027</h2>
        <p>
          For each job, keep a person in charge of anything that goes to a
          customer until you trust the results.
        </p>
        <p>
          <strong>1. Following up on quotes and invoices.</strong> An agent
          can check which quotes have gone quiet, look up the customer&apos;s
          history, and draft a polite nudge for you to approve.
        </p>
        <p>
          <strong>2. Sorting new inquiries.</strong> When a form or email
          arrives, an agent can read it, tag it by type, pull the details
          into your system, and draft a first reply.
        </p>
        <p>
          <strong>3. Triaging the inbox.</strong> An agent can sort messages
          into &quot;needs you today,&quot; &quot;can wait,&quot; and
          &quot;handled,&quot; and prepare short summaries of long threads.
        </p>
        <p>
          <strong>4. Getting ready for appointments.</strong> Before a visit
          or meeting, an agent can gather the customer&apos;s past orders,
          open questions and notes into one page.
        </p>
        <p>
          <strong>5. Filing and tagging documents.</strong> Receipts,
          contracts and forms can be read, labeled and filed in the right
          place. The report prices classification and tagging at an average
          of $0.10 per million tokens (Fig. V.9), one of the lower-cost kinds
          of work it measured.
        </p>

        <h2>What agents cost to run</h2>
        <p>
          Agents read a lot. In October, the average agentic request carried
          86,200 tokens, compared with about 3,500 for human keys, &quot;a
          gap of about 24×&quot; (Part I). Input tokens made up 99% of
          agentic usage (Fig. III.4).
        </p>
        <p>
          Agents also got much cheaper to run. In the first week of January,
          agentic keys paid $1.00 per million tokens. By November, they were
          &quot;down 88% to $0.12&quot; (Fig. V.8). Part of that is caching:
          by the week of November 9, 91% of agentic input tokens were read
          from cache, up from 55% in the week of December 1, 2025 (Fig.
          III.5). Prices are for the platform as a whole, so your cost will
          differ.
        </p>

        <h2>What to ask before you hand a job to an agent</h2>
        <ul>
          <li>
            Is the job a series of steps that follow the same pattern each
            time?
          </li>
          <li>
            Can a person check the result before it reaches a customer?
          </li>
          <li>What does a mistake cost?</li>
          <li>
            What tools or accounts would the agent need access to, and who
            controls that access?
          </li>
        </ul>
        <p>
          If the answers are &quot;yes, yes, small, and limited,&quot; it is
          a good candidate.
        </p>

        <h2>Limits of this data</h2>
        <ul>
          <li>
            The data covers one platform through November 30, 2026.
          </li>
          <li>
            The 79% figure is a classification estimate based on how keys
            behave.
          </li>
          <li>
            The report notes some traffic labeled human &quot;is really
            software handling simpler tasks,&quot; so the agent share could
            be even larger.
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

        <h2>Find the right jobs for an agent</h2>
        <p>
          Not every job fits. The AI Opportunity Map from StorenTech AI helps
          you find which jobs in your business could be handed to an agent
          first, and what to leave alone.{" "}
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
