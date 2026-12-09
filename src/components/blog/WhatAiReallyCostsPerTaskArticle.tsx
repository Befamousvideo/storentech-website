import Link from "next/link";
import { IntakeLink } from "@/components/IntakeLink";
import { InterviewLink } from "@/components/InterviewLink";
import { MapValueCard } from "@/components/MapValueCard";
import type { BlogPost } from "@/lib/blog";
import { site } from "@/lib/site";

const OPENROUTER_MODELS_URL = "https://openrouter.ai/models";

export function WhatAiReallyCostsPerTaskArticle({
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
            You&apos;re looking at AI for a real job in the business: answering
            tickets, qualifying leads, or clearing a pile of follow-ups. The
            demo looks clean. Then a quieter question shows up: what happens to
            the bill once this runs every day?
          </p>
          <p>
            That worry is fair. A lot of software costs a flat monthly fee. AI
            often does not. Cost depends on how much work the model does, and on
            which model you give the job to. If every task, simple or hard, goes
            to the same expensive model, the bill can climb faster than the
            results.
          </p>
        </div>

        <h2>What an AI job actually costs to run</h2>
        <p>
          When a model handles a task, it reads the material you give it and
          writes a result. A short job, such as tagging an email or sorting a
          ticket, uses less of that work than a long one that has to reason
          through exceptions or draft a careful reply.
        </p>
        <p>
          That pricing model is sometimes called token economics: AI providers
          charge by the amount of text a model reads and writes.
        </p>
        <p>
          The model you choose matters as much as the size of the job.{" "}
          <a
            href={OPENROUTER_MODELS_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Public model catalogs
          </a>{" "}
          show a wide spread: cheaper models can cost a small fraction of the
          top models per task. The top models earn their price on hard problems.
          They are a poor default for work your team would call routine.
        </p>
        <p>
          The running cost of an automation is the sum of the tasks it ran, at
          the rates of the models you assigned. It is not only &quot;whatever
          shows up on the invoice at month-end.&quot;
        </p>

        <h2>Match each job to the right model</h2>
        <p>
          Think of model choice the way you already think about staffing. You
          would not pull a senior person off a hard problem to sort the inbox.
          You also would not leave a close call to someone who only has time to
          skim.
        </p>
        <p>
          Routine work can go to cheaper models: classifying a ticket, tagging a
          message, drafting a first-pass summary, filling a standard field.
          Harder reasoning can go to stronger models: a messy exception, a lead
          that is not an obvious yes or no, a reply that has to be right before
          a person sends it.
        </p>
        <p>
          The point is not to cheap out on quality. It is to stop paying
          top-model rates for work that does not need them, and to keep the
          stronger models for the jobs where judgment matters. That split is one
          of the simplest ways to keep AI costs predictable as volume grows.
        </p>

        <h2>Route each task to the right model through one door</h2>
        <p>
          You do not have to rebuild a tool every time you change which model
          does a job. For example, a developer we know who builds streaming TV
          apps for a broadcast station routes each task to the right model
          through one API service such as OpenRouter, using tools like OpenCode.
        </p>
        <p>
          The useful part of that setup is the routing. One door sends routine
          tasks to cheaper models and harder tasks to stronger ones. If a job
          changes, or a better model appears, the assignment can change in one
          place instead of across a pile of separate tools. Usage is also easier
          to see, because the work is not scattered across disconnected
          accounts.
        </p>
        <p>
          That keeps costs predictable: each kind of task has an assigned model,
          and routine work cannot quietly land on the expensive one. We are
          describing the design, not a measured result. Your own costs will
          depend on your volume, your jobs, and the models you choose.
        </p>

        <h2>Track cost per result, not just the monthly bill</h2>
        <p>
          A monthly AI bill tells you what you spent. It does not tell you
          whether the spend was worth it.
        </p>
        <p>
          Cost per result does. That means what it cost to run the AI for one
          finished unit of work: one ticket handled, one lead qualified, one
          report drafted for a person to review. When you can see that number,
          you can set it next to the value of the work — staff time returned, a
          faster response, a lead that did not sit in the queue.
        </p>
        <p>
          If cost per result starts to creep up, you can look at the job, not
          just the vendor invoice. A routine step may be using a stronger model
          than it needs, or sending the model more material than it should. You
          cannot make that call from a single lump sum. A cheaper model that
          handles a ticket poorly, so a person has to redo it, is not actually
          cheaper.
        </p>

        <h2>See the running cost next to the return</h2>
        <p>
          This is the gap a lot of AI proposals leave open. They talk about what
          the tool might save. They say less about what it will cost to run once
          it is on every day.
        </p>
        <p>
          StorenTech starts with a paid{" "}
          <Link href="/opportunity">AI Opportunity Map</Link>.{" "}
          {site.offer.priceLine} It looks at real work in your business and
          ranks which automations are worth doing first. It also shows what an
          automation will cost to run next to its return, so you can see both
          sides before you build.
        </p>
        <p>That is how cost stays a business decision instead of a surprise.</p>
        <p>
          If you already have an agent running and want a budget, a hard cap,
          and an alert on the meter, see{" "}
          <Link href="/blog/ai-agent-cost-controls">
            What Does It Cost to Run an AI Agent?
          </Link>
          . This post is about the other half: the right model for each task,
          and cost per result.
        </p>

        <h2>Book an AI Opportunity Map</h2>
        <MapValueCard />
        <p>
          If you are worried that an AI bill will balloon, start with the
          numbers on one real job in your business: what it costs to run, what a
          good result is worth, and which model that job actually needs.
        </p>
        <p>
          <InterviewLink>{site.offer.interviewCta}</InterviewLink> or{" "}
          <IntakeLink>{site.offer.bookingCta}</IntakeLink>. The{" "}
          <Link href="/opportunity">AI Opportunity Map</Link> is paid work. You
          keep the report.
        </p>

        <section className="blog-faq" aria-labelledby="faq-heading">
          <h2 id="faq-heading">Common questions</h2>
          {post.faqs.map((item) => (
            <div className="faq-item" key={item.question}>
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </div>
          ))}
        </section>

        <section className="blog-cta">
          <div className="btn-row">
            <InterviewLink className="btn btn-solid">
              {site.offer.interviewCta}
            </InterviewLink>
            <IntakeLink className="btn">{site.offer.bookingCta}</IntakeLink>
          </div>
        </section>
      </div>
    </article>
  );
}
