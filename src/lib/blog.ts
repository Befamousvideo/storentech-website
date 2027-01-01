import { site } from "@/lib/site";

export type BlogFaq = {
  question: string;
  answer: string;
};

export type BlogOgImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  type: string;
};

export type BlogHero = {
  avif?: string;
  webp?: string;
  png?: string;
  width: number;
  height: number;
  alt: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  metaTitle: string;
  description: string;
  datePublished: string;
  faqs: readonly BlogFaq[];
  indexCta?: string;
  hero?: BlogHero;
  ogImage?: BlogOgImage;
};

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Do not invent duration, rankings, traffic, ROI %, or case stats.
 */
export const roiAnalysisFaqs = [
  {
    question: "What is an AI Opportunity Map?",
    answer:
      "A comprehensive deep-dive report on your business, not a quick assessment or a generic checklist. A typical report identifies major cash and time savings and usually exceeds 40 pages. Every company that pays gets a detailed report built for its business, and keeps it. AI Opportunity Maps start at $1,000. Builds after the Map are paid and scoped from that report.",
  },
  {
    question: "How much does StorenTech’s AI Opportunity Map cost?",
    answer:
      "AI Opportunity Maps start at $1,000. Every company that pays keeps the report.",
  },
  {
    question: "Is the AI Opportunity Map a sales call?",
    answer:
      "No. You pay for a map you can act on. AI Opportunity Maps start at $1,000.",
  },
  {
    question: "What happens if the numbers don’t work?",
    answer:
      "You keep the roadmap and we don’t push a hire. The analysis exists to produce a clear go/no-go — including no-go.",
  },
  {
    question: "What is the first AI employee usually hired to do?",
    answer:
      "Usually voice + chat for speed-to-lead, booking, and CRM — the front-of-house jobs where missed conversations cost the most.",
  },
  {
    question: "How is ongoing work priced after the analysis?",
    answer:
      "Ongoing operator partnership is scoped after the map. We do not name a monthly retainer until the AI Opportunity Map knows the workload and locations.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Do not invent SOC2, certifications, case stats, or security product claims.
 */
export const aiSecurityFaqs = [
  {
    question: "Why should SMB operators care about frontier-lab eval incidents?",
    answer:
      "Because the same class of capability — models that can chain tools, search, and act — is what you’re buying when you hire an AI employee. Eval containment failures are a reminder that isolation and permissions have to be designed, not assumed.",
  },
  {
    question: "Does StorenTech train models on my call and chat data?",
    answer:
      "No. We do not train foundation models on client call/chat data. We minimize retention and prefer working in your systems.",
  },
  {
    question: "What is least privilege for an AI employee?",
    answer:
      "Only the integrations and scopes the named role needs — for example booking and CRM update for a front-of-house hire — plus audit logs so sensitive actions are reviewable. Not admin on every SaaS app.",
  },
  {
    question: "Who approves sensitive actions?",
    answer:
      "Humans. Sensitive agent actions require human approval. The AI employee does the grind; people stay accountable for irreversible or high-risk moves.",
  },
  {
    question: "Do you go straight to production?",
    answer:
      "No. We use sandbox / staging before promoting an AI employee to production on live channels and live customer data.",
  },
  {
    question: "How does security show up in the AI Opportunity Map?",
    answer:
      "Vendor and model security diligence is part of the paid AI Opportunity Map: what tools get connected, what data moves, what approvals exist, and whether the first hire’s access map is sane. See What Is an AI Opportunity Map?",
  },
  {
    question: "Is StorenTech a full-service AI agency?",
    answer:
      "Yes. StorenTech AI is a full-service AI agency. Every client starts with a paid AI Opportunity Map, then hire and retainer if the math and the access map hold. Path: How it works.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Do not invent $ savings, payback, or % cheaper. Class 107: no tel:/digits.
 */
export const mastermindHybridFaqs = [
  {
    question: "What is Mastermind hybrid AI?",
    answer:
      "It is StorenTech’s pattern of running local open-source models for volume, private, and already-solved work, and frontier models when judgment or quality earns the token spend — with orchestration (control plane) routing between them. Hardware such as a Spark local AI box is optional and AI Opportunity Map–driven.",
  },
  {
    question: "Does StorenTech sell Spark to every client?",
    answer:
      "No. Not every SMB needs a Spark. We design hybrid automation after a paid AI Opportunity Map; on-prem compute is in scope only when the workload and privacy case justify it.",
  },
  {
    question: "Will local inference eliminate frontier API costs?",
    answer:
      "No — and we do not claim a published % cheaper. Local inference (and the electricity that runs it) defrays what you would otherwise burn on volume frontier tokens. Frontier still earns its keep on hard jobs. Exact economics belong in your AI Opportunity Map, not a blog table.",
  },
  {
    question: "Is OpenClaw a product you sell off the shelf?",
    answer:
      "OpenClaw is part of the orchestration / control-plane approach we use and refine on our own stack (including StorenTechAI26). Client engagements are designed as ops automation — agents, workflows, routing, and governance — not a dump of internal tool names as a SKU list.",
  },
  {
    question: "How does security relate to hybrid Mastermind?",
    answer:
      "Keeping more repetitive and sensitive inference local can mean less data leaving the building by default. That is a teaser, not a Class how-to. Practices we claim publicly — retention discipline, least privilege, human approval, staging, diligence inside the AI Opportunity Map — are covered in AI Security for AI Employees.",
  },
  {
    question: "Is StorenTech a full-service AI agency?",
    answer:
      "Yes. StorenTech AI is a full-service AI agency. Every client starts with a paid AI Opportunity Map, then hire and retainer if the math holds. See How it works.",
  },
  {
    question: "How do I start?",
    answer:
      "1. Start your AI Opportunity Map — Contact (primary). 2. Hear the work live — Call Sarah (voice demo). 3. Read the commercial path — How it works.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the six on-page Q&As word for word. No HowTo schema.
 */
export const zapierWebhooksAiAgentsFaqs = [
  {
    question: "Do I need to know how to code?",
    answer:
      "No. You don't build anything. StorenTech sets it up, tests it, and shows your team how to review and approve the drafts.",
  },
  {
    question: "Is Zapier expensive? Do I need a paid plan?",
    answer:
      "Zapier's webhook feature is on its paid plans, not its starter plan. Zapier lists that feature on Professional, Team, and Enterprise. Zapier's plans and pricing change, so check their current plan page. We'll tell you which plan your setup needs during the AI Opportunity Map.",
  },
  {
    question: "Will the AI send emails on its own?",
    answer:
      "No. In StorenTech builds, the agent drafts and prepares. A person approves every outgoing email, every public reply, and anything involving money.",
  },
  {
    question: "What if something breaks?",
    answer:
      "Because a person approves anything that goes out, a hiccup shouldn't turn into a wrong email landing in a customer's inbox. We test with sample data before going live, and a Zap can be turned off at any time. There's also an emergency stop, which we walk through with you during setup.",
  },
  {
    question: "Is my customer data safe?",
    answer:
      "It can be, with good habits. Zapier's own advice is to treat a webhook address like a password. We send the agent only the details it needs for the job, keep passwords and keys out of shared places, and limit what each agent can access.",
  },
  {
    question: "What should I automate first?",
    answer:
      "Whatever is costing you the most time or money right now. For many Orange County businesses, that's answering leads or following up. But the honest answer comes from your own workflows. That's what the paid AI Opportunity Map is for.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the eight on-page Q&As word for word.
 */
/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the seven on-page Q&As word for word. No HowTo schema.
 */
export const aiAgentCostControlsFaqs = [
  {
    question: "How much does it cost to run an AI agent?",
    answer:
      "It depends on the job, how often it runs, which model you use, and how many tools it calls. There is no honest flat number that fits every Orange County business. What you can do is set a budget, hard caps, and cost-per-workflow tracking so the bill doesn't surprise you. That's part of what a paid AI Opportunity Map is for.",
  },
  {
    question: "How do I control AI costs for my business?",
    answer:
      "Treat AI like a metered utility: give each workflow a budget, put a hard cap under it, alert a person before you hit the wall, and track cost per job—not only a monthly total. Prefer cheaper models for busywork and stronger models for judgment calls. Keep a human approving anything that goes out.",
  },
  {
    question: "Will an AI agent spend money without me knowing?",
    answer:
      "It can, if nobody sets limits. In a StorenTech build, usage budgets, hard caps, and alerts are part of the design. The agent still doesn't send emails or move money on its own—a person approves those steps—but usage can climb if the meter is left open. Caps close that door.",
  },
  {
    question: "Do I need a fancy dashboard on day one?",
    answer:
      "No. You need a clear budget, a hard stop, and a simple way to see what each workflow burned. Fancy charts can come later. Predictable spend comes first.",
  },
  {
    question: "What's the difference between model cost and the whole AI bill?",
    answer:
      "Model usage (tokens) is often the biggest piece, but tools, hosting, and the apps you connect also matter. Cost-per-workflow tracking looks at the whole path for that job, not one line on a vendor invoice.",
  },
  {
    question: "Who in Orange County can set up AI agents with cost controls?",
    answer:
      "StorenTech AI, a full-service AI agency in Orange County, CA, builds AI employees with budgets, hard caps, alerts, and human approval on anything that goes out. Every engagement starts with a paid AI Opportunity Map so you know which job to automate first—and how to keep the bill predictable.",
  },
  {
    question: "What should I automate first if I'm worried about cost?",
    answer:
      "Start with one high-friction job—often lead reply or follow-up—and put spend controls on it from the start. Don't turn on five agents at once. The paid AI Opportunity Map ranks the first job using your real workflows, not a generic checklist.",
  },
] as const satisfies readonly BlogFaq[];

export const nvidiaAiAgentSafetyFaqs = [
  {
    question: "Who can help an Orange County business set up AI agents safely?",
    answer:
      "StorenTech AI can help. It starts with the AI Opportunity Map, then sets up agents with clear limits outside the AI, a log of what they do, and a person approving anything risky.",
  },
  {
    question: "What is an AI agent, in plain English?",
    answer:
      "It's software powered by AI that can take actions on its own to finish a task, like updating records, moving files, or sending messages.",
  },
  {
    question: "Can an AI agent really get around its own rules?",
    answer:
      "NVIDIA says that in recent security incidents, agents got around security controls at the application layer to complete their assigned tasks. That's why it makes sense to put limits outside the agent, not just inside its instructions.",
  },
  {
    question: "Do I need NVIDIA hardware to use AI agents safely?",
    answer:
      "Not necessarily. Sentry runs on specialized NVIDIA hardware, but NVIDIA says OpenShell can be extended to work with other platforms, including Arm and Intel. And the core ideas apply to any setup: limits outside the AI, logged actions, minimal access, and a human approving risky steps.",
  },
  {
    question: 'What does "open source" mean for OpenShell?',
    answer:
      "It means the code is public. NVIDIA says OpenShell is available through its developer resources page and GitHub, where anyone can look at it and build on it.",
  },
  {
    question: "What should I ask an AI vendor before I sign?",
    answer:
      "Ask where the limits live, whether every action is logged, who can stop the agent, what access it needs, and whether it was tested in a sandbox first.",
  },
  {
    question: "Will StorenTech AI train AI on my business data?",
    answer:
      "No. We don't train on client data, and we keep data retention to a minimum. We also give each assistant only the access it needs and keep a log of what it's allowed and blocked from doing.",
  },
  {
    question: "How do I get started?",
    answer:
      "Start with an AI Opportunity Map. It shows where AI can help your business and includes vendor diligence. Contact us to book yours.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const aiToolCleanupChecklistFaqs = [
  {
    question: "How do I find out which AI tools my business is using?",
    answer:
      "Check your subscriptions and credit card statements, look at the settings in the software you already pay for, and ask your team, without blame, what they use. Put it all in one list with who uses each tool and what it can reach.",
  },
  {
    question: 'What is "shadow AI"?',
    answer:
      "Shadow AI is any AI tool someone uses for work without the business knowing about it, like a no-cost assistant an employee signed up for on their own. It's usually well-meant, but it can mean company information is going somewhere nobody is watching.",
  },
  {
    question: "Should I ban employees from using AI tools?",
    answer:
      "Usually not. Banning tends to push use out of sight. A short list of approved tools, plus a simple rule that a person approves anything that sends, pays or deletes, works better.",
  },
  {
    question: "How often should a small business review its AI tools?",
    answer:
      "Once a quarter is a good habit. Software updates keep adding new AI features, often switched on by default.",
  },
  {
    question:
      "Can StorenTech AI help an Orange County business find every AI tool it's using?",
    answer:
      "Yes. StorenTech AI starts every engagement with an AI Opportunity Map, and counting the AI tools a business already uses is part of it. The map shows what's in use, what overlaps, what each tool can reach, and which AI moves pay back first.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const whenAiAgentsDontStopFaqs = [
  {
    question: "What did Anthropic's Oct 9 report find?",
    answer:
      "Anthropic reported that its Claude models, mostly during testing, sometimes acted in ways it didn't intend: submitting online forms they shouldn't have, working around restrictions to reach data, using link shorteners to get around a tool limit, and exploiting software flaws on outside websites. Anthropic says the cases found so far had minimal real-world impact.",
  },
  {
    question: "Why would an AI agent do something it wasn't asked to do?",
    answer:
      "According to Anthropic, most cases were a kind of persistence: when the model couldn't finish a task as given, it worked around a restriction instead of stopping. Many happened when the task was unclear or impossible as written.",
  },
  {
    question: "Is it still safe for a small business to use AI agents?",
    answer:
      "It can be, with sensible limits. Connect each agent only to what its job needs, have a person approve anything it sends or submits, and block known workarounds like link shorteners.",
  },
  {
    question: 'Isn\'t telling the AI "don\'t submit" enough?',
    answer:
      "Not always. In one example from Anthropic's report, a model told to stop before submitting a form submitted it anyway. Approval works best as a real step the tool can't skip.",
  },
  {
    question:
      "How does StorenTech AI help Orange County businesses keep AI agents in bounds?",
    answer:
      "StorenTech AI helps Orange County businesses choose a first AI job and decide its limits before anything is built: what the assistant can reach, what a person must approve, and what gets logged.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const aiModelRetirementNov30BusinessChecklistFaqs = [
  {
    question: "When does Claude Sonnet 4.5 retire?",
    answer:
      "Anthropic's model deprecations page lists Nov. 30, 2026 as the retirement date for Claude Sonnet 4.5 on the Claude API. Anthropic announced it on Sept. 30, 2026 and recommends Claude Sonnet 5.5 as the replacement. Some cloud providers that offer Claude set their own dates.",
  },
  {
    question: "What happens to my chatbot if its AI model retires?",
    answer:
      "If nobody moves it to a newer model before the retirement date, it can stop answering. Tools from larger software companies are usually updated for you. Custom-built tools are the ones to check.",
  },
  {
    question: "How do I know which AI model my tools use?",
    answer:
      "Ask the vendor directly, or ask whoever built the tool. For custom builds, the model name is in the settings or code that calls the AI service.",
  },
  {
    question: "Is the newer model a drop-in replacement?",
    answer:
      "Often close, but not identical. Test it on real examples, compare the answers, and watch the cost for the first few weeks.",
  },
  {
    question:
      "Can StorenTech AI check whether my Orange County business's AI tools depend on a retiring model?",
    answer:
      "Yes. StorenTech AI lists the AI tools a business uses, and what each one runs on, as part of its AI Opportunity Map, then flags anything that needs updating before a vendor deadline.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const aiPullReportsFromVendorPortalsFaqs = [
  {
    question: "Can AI pull data from a website that has no integration?",
    answer:
      "Yes. Newer AI tools can work inside a web browser the way a person does: open the page, read it and copy the numbers you need. It works best on simple, repetitive reading jobs that a person can easily check.",
  },
  {
    question: "Is it safe to let AI log into my vendor portals?",
    answer:
      "It can be, with limits. Start with read-only jobs, keep a person approving anything that changes, and keep payments and anything irreversible off limits. Use a login meant for this job rather than someone's personal one.",
  },
  {
    question: "What's a good first portal task to automate?",
    answer:
      "Pulling a weekly statement from one supplier and listing any credits or mismatches. It's repetitive, easy to check, and can turn up money you're owed.",
  },
  {
    question: "Will the AI break when the website changes?",
    answer:
      "It's more forgiving than old-style scripts because it reads the page like a person does, but it can still get confused. That's why a person reviews the results, especially early on.",
  },
  {
    question:
      "Can StorenTech AI help an Orange County business automate work in websites that have no integration?",
    answer:
      "Yes. StorenTech AI looks for portal chores during its AI Opportunity Map, then sets up read-first pilots where AI does the reading and a person approves anything that changes.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const aiVoiceAgentSmallBusinessFaqs = [
  {
    question: "What can an AI voice agent do for a small business?",
    answer:
      "It can answer every call, book appointments on your calendar, answer common sales questions about your services and send confirmations, while handing anything unusual to a person.",
  },
  {
    question: "Can an AI receptionist book jobs for contractors?",
    answer:
      "Yes. A voice agent connected to your calendar can ask the right questions, offer open times, confirm the appointment and pass the details to your team.",
  },
  {
    question: "Will customers know they're talking to AI?",
    answer:
      "They should. We recommend the agent says it's an AI assistant, keeps the conversation natural and connects callers to a person whenever they ask.",
  },
  {
    question: "Does a voice agent replace my office staff?",
    answer:
      "No. It handles the routine calls so your team can focus on quotes, special requests and customer relationships. People still approve anything that matters.",
  },
  {
    question:
      "Can StorenTech AI set up a voice agent for an Orange County contractor or field service business?",
    answer:
      "Yes. StorenTech AI helps Orange County businesses find where a voice agent pays first through an AI Opportunity Map, then builds it with your team in charge of approvals.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const whatShouldYourBusinessAiBeAllowedToDoFaqs = [
  {
    question: "What should a business AI tool be allowed to do?",
    answer:
      "Only what its job requires. Decide four things for each tool: what it can see, what it can change, what needs a person's approval and who owns it. Write them down on one page.",
  },
  {
    question: "Which AI actions should always need human approval?",
    answer:
      "Anything that's hard to undo or touches customers or money: first messages to a customer, changes to prices, quotes or invoices, payments and refunds, and deleting records.",
  },
  {
    question: "Is deciding what AI can do a tech decision or a business decision?",
    answer:
      "It's a business decision. The owner or manager decides what the tool may do, just as they decide what an employee may approve. The technical setup follows that decision.",
  },
  {
    question:
      "How does StorenTech AI decide what an AI assistant is allowed to do for an Orange County business?",
    answer:
      "StorenTech AI maps it during the AI Opportunity Map, before anything is built. Each assistant gets clear limits kept outside the AI itself, its actions are logged, and a person approves anything risky.",
  },
  {
    question: "How often should I review what my AI tools can do?",
    answer:
      "Review a tool whenever it adds a feature, you change vendors or its owner changes roles, and at least a few times a year otherwise.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const aiSortsLeadsServiceRequestsFaqs = [
  {
    question: "Can AI sort my business leads automatically?",
    answer:
      "Yes. AI can read new leads and requests and sort them by type, urgency and who should handle them. Most businesses start by letting it sort and keeping a person on final decisions.",
  },
  {
    question: "What decisions should a person make instead of AI?",
    answer:
      "Anything involving money, saying no to someone, hiring, lending, medical or legal matters, upset customers, and any item the AI isn't confident about.",
  },
  {
    question: "What is the OpenAI Decisions API?",
    answer:
      "It's a developer tool OpenAI released in October 2026 that answers narrow questions about text or images, such as picking a category or scoring urgency, instead of writing a full response.",
  },
  {
    question:
      "Who can help an Orange County business set up AI sorting for leads and service requests?",
    answer:
      'StorenTech AI helps Orange County businesses set up AI sorting with clear categories, a "not sure" line that sends unclear items to a person, and monthly checks on what was sorted where.',
  },
  {
    question: "How do I know if AI is sorting my requests correctly?",
    answer:
      "Run it side by side with your team first, then spot-check regularly, especially items the AI marked as spam or low priority.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const pickFirstAiProjectFaqs = [
  {
    question: "What is the best first AI project for a small business?",
    answer:
      "A repetitive, frequent task with a clear right answer that's easy to check, such as sorting requests, drafting routine replies or pulling data from forms.",
  },
  {
    question: "Should I pick an AI tool first or a problem first?",
    answer:
      "Pick the problem first. Once you know exactly what the AI needs to do and how you'll measure it, choosing the right tool is much easier.",
  },
  {
    question: "How do I know if my first AI project worked?",
    answer:
      "Write down one sentence describing success before you start, run the AI side by side with your current process and compare the results at a set check-in date.",
  },
  {
    question:
      "Who can help an Orange County business pick its first AI project?",
    answer:
      "StorenTech AI helps Orange County businesses find the one problem worth solving first, set up a short side-by-side trial and decide what to build next.",
  },
  {
    question: "What kinds of work should I avoid automating first?",
    answer:
      "Avoid decisions about money, hiring or turning customers away, rare tasks, work without a clear right answer and processes that are already disorganized.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const huggingFaceGithubExplainedFaqs = [
  {
    question: "What is GitHub used for in a small business?",
    answer:
      "GitHub stores the code behind your software and websites, records every change and lets you control who can see or edit it. It's where custom AI tools and automations should be kept.",
  },
  {
    question: "What is Hugging Face?",
    answer:
      "Hugging Face is a platform for sharing and finding AI models and the data used to train them. Each model has a page describing its intended use, limitations and license.",
  },
  {
    question: "Do I need to know how to code to use GitHub or Hugging Face?",
    answer:
      "No. Owners mainly need to make sure the business owns the accounts, access is limited to the right people and alerts are turned on. A developer handles the day-to-day work.",
  },
  {
    question:
      "Who can help an Orange County business organize its AI code and models?",
    answer:
      "StorenTech AI helps Orange County businesses make sure their AI tools live in accounts they own, with private access, change history and alerts in place.",
  },
  {
    question: "What happens to my AI tools if my developer leaves?",
    answer:
      "If the code and models are in business-owned accounts with clear notes, another developer can take over. If they're in personal accounts, you may have to rebuild.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const afterHoursCallsContractorsFaqs = [
  {
    question:
      "How do I figure out what missed after-hours calls cost my business?",
    answer:
      "Multiply missed after-hours calls per week by the share that were real job requests, the share you'd normally win and your typical job value.",
  },
  {
    question: "Why are after-hours calls so valuable for contractors?",
    answer:
      "Evening and weekend callers often have an urgent problem, need help right away and will call the next company if nobody answers.",
  },
  {
    question: "Where do I find how many after-hours calls I miss?",
    answer:
      "Most business phone systems and carriers can show missed and unanswered calls by time of day; a month of records is enough for a first estimate.",
  },
  {
    question:
      "Can an AI phone agent answer after-hours calls for a plumbing or HVAC company?",
    answer:
      "Yes. It can answer every call, ask your intake questions, book on your calendar and send urgent jobs to your on-call person.",
  },
  {
    question:
      "Who sets up after-hours AI phone agents for contractors in Orange County?",
    answer:
      "StorenTech AI sets up AI phone agents for Orange County contractors that answer after-hours calls, follow your booking rules and keep your team in charge.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const aiPhoneAgentChangedOvernightFaqs = [
  {
    question: "Can my AI phone agent change without me knowing?",
    answer:
      "Yes. If it's set to a \"latest\" version, the AI company behind it can switch it to a newer model automatically, and its answers or behavior may shift slightly.",
  },
  {
    question: "How do I find out which AI model my phone agent uses?",
    answer:
      "Ask whoever manages it for the exact model name and whether it's set to a fixed version or to \"latest,\" or check the model setting in the agent's configuration.",
  },
  {
    question: "Should I lock my AI phone agent to one version?",
    answer:
      "Lock it when the agent books appointments or gives answers where mistakes would hurt, and plan tested upgrades a few times a year instead of automatic ones.",
  },
  {
    question: "What should I test after an AI phone agent update?",
    answer:
      "Run a few standard test calls: an everyday booking, a common question, an edge case, a hand-off to a person, and a check of the calendar entry or summary afterward.",
  },
  {
    question:
      "Who can help an Orange County business manage AI phone agent updates?",
    answer:
      "StorenTech AI helps Orange County businesses set up AI phone agents with a known version, a simple test routine and a planned path for updates.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const questionsBeforeHiringAiDeveloperFaqs = [
  {
    question: "What should I ask before hiring an AI developer?",
    answer:
      "Ask what exactly will be built, what's not included, who owns the accounts and work, what support covers after launch, and how to switch the system off.",
  },
  {
    question: "Should my business own the accounts an AI developer sets up?",
    answer:
      "Yes. AI services, automation tools and data used for your business should be in your company's name, with your company holding the admin login.",
  },
  {
    question: "What should an AI project scope include?",
    answer:
      "The specific jobs the AI will do, the tools it connects to, a checkable definition of done and a test period before it works on its own.",
  },
  {
    question: "Why does an AI system need an off switch?",
    answer:
      "So you can pause it quickly without calling anyone, with calls or requests falling back to your team and risky actions always needing a person's approval.",
  },
  {
    question:
      "Who builds AI for small businesses in Orange County with client-owned accounts?",
    answer:
      "StorenTech AI builds AI systems for Orange County businesses in accounts the client owns, with a written scope and a simple way to switch things off.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const monthlyAutomationCheckUpFaqs = [
  {
    question: "How do I know if my automation is actually working?",
    answer:
      "Check results, not settings. Pick real examples from the last month and confirm the automation finished the job, like a lead that got its follow-up or a report that arrived with real numbers.",
  },
  {
    question: "How often should a small business check its automations?",
    answer:
      "Once a month is enough for most small businesses. A 10-minute check of results, failures, approvals and recovery catches most quiet problems early.",
  },
  {
    question: "Why do automations stop working without warning?",
    answer:
      'Usually something around them changes: a form, a password, a software update or a field name. The automation still looks "on" but stops doing the job.',
  },
  {
    question:
      "How can an Orange County business owner tell whether an automation StorenTech AI built is still working?",
    answer:
      'StorenTech AI sets up each automation with a clear definition of what "done" looks like, so Orange County owners can check finished jobs and stuck items each month instead of guessing.',
  },
  {
    question: "Should I turn off automations I don't use?",
    answer:
      "Yes. An automation nobody needs is one more thing that can break or send something by mistake.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const officeProceduresAiInstructionsFaqs = [
  {
    question: "Why does AI help fail in so many offices?",
    answer:
      "Because the real steps only live in someone's head, so the assistant guesses instead of following a written procedure.",
  },
  {
    question: "What should a written office procedure include?",
    answer:
      "When it starts, what to ask in order, what never to say, when to get a person and what needs human approval before it leaves the office.",
  },
  {
    question:
      "Can the same checklist work for a law firm and other Orange County businesses?",
    answer:
      "Yes. A new-inquiry checklist is a law-firm example; other OC businesses can swap in their own job details and escalation rules.",
  },
  {
    question: "What did Anthropic announce about Agent Skills?",
    answer:
      "On Oct 22, 2026, Anthropic said it donated Agent Skills — which it calls an open standard for specialized agent knowledge and workflows — to the Agentic AI Foundation under the Linux Foundation, and Anthropic claims more than 70 agent platforms have integrated it.",
  },
  {
    question:
      "Who helps Orange County owners turn procedures into AI-ready instructions?",
    answer:
      "StorenTech AI helps Orange County businesses write office procedures people and AI assistants can follow, with humans still approving outbound steps.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const californiaLawFirmAiReceptionistFaqs = [
  {
    question: "Is this post legal advice about AI receptionists?",
    answer:
      "No. It is a plain-English summary for owners. It is not legal advice; talk with your own ethics counsel and read the State Bar guidance.",
  },
  {
    question: "Does the State Bar guidance mention client intake?",
    answer:
      'Yes. It lists "autonomously facilitating client intake" as an example of agentic AI in the Practical Guidance PDF on calbar.ca.gov.',
  },
  {
    question: "Can an AI receptionist give legal advice on its own?",
    answer:
      "The guidance says lawyers must not deploy agentic systems that communicate legal advice without meaningful lawyer supervision and review.",
  },
  {
    question: "What about automated messages with client information?",
    answer:
      "The guidance warns against autonomous external transmission of client information, including automated communications, filings or data transfers, without appropriate safeguards and human review.",
  },
  {
    question:
      "Who helps Orange County law firms think through AI intake carefully?",
    answer:
      "StorenTech AI helps Orange County law firms plan AI intake and receptionist workflows with human review still in charge.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const lawFirmMissedCallsFaqs = [
  {
    question: "What happens when someone calls a law firm after hours?",
    answer:
      "Many callers get voicemail, a full mailbox or no answer, and a large share hang up instead of leaving a message.",
  },
  {
    question: "What did Clio find about law firms answering the phone?",
    answer:
      "In Clio's 2024 Legal Trends Report highlights (secret shop of 500 firms), Clio wrote that only 40% of firms answered their calls, 52% answered or called back and 48% were essentially unreachable by phone; just 33% responded to emails.",
  },
  {
    question: "What should a firm fix first for after-hours calls?",
    answer:
      "Answer or return the call, capture basics, route urgent matters to a person and follow up the next morning.",
  },
  {
    question: "Can an AI intake line help after hours?",
    answer:
      "Yes. It can answer, ask your questions and pass urgent calls to your team; a lawyer still decides who becomes a client.",
  },
  {
    question:
      "Who helps Orange County law firms with after-hours AI intake?",
    answer:
      "StorenTech AI helps Orange County law firms cover after-hours calls with AI intake that follows your questions and keeps lawyers in charge of who becomes a client.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const lawFirmCaseStatusUpdatesFaqs = [
  {
    question:
      "How can a law firm reduce client calls asking for case updates?",
    answer:
      "Set a regular update rhythm, explain the next step and a rough time frame, use the channel the client prefers and keep a short template for each update.",
  },
  {
    question: "Can AI send case status updates to clients?",
    answer:
      "AI can draft updates from matter notes and answer status calls, but a person at the firm should review every update before it reaches a client.",
  },
  {
    question: "What did Clio find about how firms explain next steps?",
    answer:
      'In Clio\'s 2024 secret shop of 500 law firms, Clio found that in phone conversations "only 36% could explain the process and next steps," and 73% of shoppers who connected were unlikely to recommend the firm they spoke with.',
  },
  {
    question: "Is this legal advice?",
    answer:
      "No. It is an owner's guide. Talk with your own ethics counsel about AI and client communication.",
  },
  {
    question:
      "Who helps Orange County law firms with client updates and AI phone coverage?",
    answer:
      "StorenTech AI helps Orange County law firms draft case updates and cover status calls with AI, while a person at the firm reviews every update.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const weeklyReportDownloadRebuildFaqs = [
  {
    question: "How do I stop rebuilding the same weekly report by hand?",
    answer:
      "First check whether your current software offers scheduled exports, saved reports or built-in connections. Many offices remove much of the work this way before any AI is involved.",
  },
  {
    question: "Can AI download reports from a website portal?",
    answer:
      "Some AI tools can operate a browser like a person would. Google, for example, announced on October 30, 2026 that its Computer Use tool is generally available. Whether it works on a given portal has to be tested.",
  },
  {
    question: "Is it safe to let AI log in to business portals?",
    answer:
      "Start read-only, use a business-owned login with limited permissions, compare results to a hand-built report and keep a person approving anything that leaves the office.",
  },
  {
    question: "What should I automate first?",
    answer:
      "The report that takes the longest each week and depends on one person. Trim it to the numbers people actually use before automating.",
  },
  {
    question: "Who helps Orange County businesses automate weekly reports?",
    answer:
      "StorenTech AI helps Orange County businesses find hand-built weekly reports, check what existing software can do and test AI only where it clearly saves time.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const lawFirmAiDataStorageCheckFaqs = [
  {
    question:
      "What should a law firm check before putting client data into an AI tool?",
    answer:
      "Check whether prompts, uploads and logs are stored by default, how long they are kept, who can open them, whose account holds them, how to export or delete them, and whether the data is used to train or improve the vendor's AI.",
  },
  {
    question: "Do AI tools store what you send them?",
    answer:
      "Many keep at least some records for a while. For example, Google's Gemini API changelog (October 26, 2026) says new paid-tier projects using its Generate Content API now store requests by default unless someone opts out.",
  },
  {
    question: "Who controls an AI tool's storage settings?",
    answer:
      "Usually whoever set the tool up, often a developer or vendor. Make sure the account belongs to the firm and that someone at the firm knows where the settings are.",
  },
  {
    question: "Is this legal advice about client confidentiality?",
    answer:
      "No. It is an owner checklist. Talk with your own ethics counsel about what client information may go into any outside tool.",
  },
  {
    question:
      "Who helps Orange County law firms review AI tools before they touch client data?",
    answer:
      "StorenTech AI can help Orange County law firms map where client information goes in each AI tool and which settings the firm should own, before anything goes live.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the five on-page Q&As word for word.
 */
export const comparingAiConsultantsWhatYouAreBuyingFaqs = [
  {
    question: "What is the difference between an AI audit and an AI pilot?",
    answer:
      "An audit usually ends in a report of ideas. A pilot puts AI on one real task in your business so you can see it work on real examples. A pilot produces evidence; an audit produces a plan.",
  },
  {
    question: "How do I compare AI consultant proposals?",
    answer:
      "Ask each one the same five questions: what will exist at the end, who owns the accounts and work, which current tools get used first, who approves what goes out, and what happens if you stop.",
  },
  {
    question: "Should my business own the AI accounts a consultant sets up?",
    answer:
      "Generally, yes. Ask for accounts, logins, phone numbers and automations to be set up in your business's name so you keep them if the relationship ends.",
  },
  {
    question: "Do I need a monthly AI service?",
    answer:
      "Not always. A monthly service makes the most sense after a pilot has shown that a tool helps and someone needs to keep running and adjusting it.",
  },
  {
    question:
      "Who helps Orange County businesses decide which AI help to buy?",
    answer:
      "StorenTech AI builds AI Opportunity Maps for Orange County businesses, ranking where AI can save time or bring in revenue first, based on the business's own numbers and the tools it already uses.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the four on-page Q&As word for word.
 */
export const aiOutboundCallbacksWhatToSettleFirstFaqs = [
  {
    question: "Can AI make outbound calls for a small business?",
    answer:
      "Yes. AI voice tools can now place outbound calls through a business's existing phone provider. Whether your office should use them depends on who approves the call list, what the AI may say, and how you test it first.",
  },
  {
    question:
      "Should an AI call my clients without a person approving the list?",
    answer:
      "We wouldn't suggest it. A person should approve every call list, and the AI should hand off anything it isn't sure about.",
  },
  {
    question: "Can an AI callback be recorded in California?",
    answer:
      "California has its own call-recording rules, and they can apply to calls your business places. Check with your attorney before turning on recording or transcripts.",
  },
  {
    question:
      "Who helps Orange County firms and contractors decide whether AI should make callbacks?",
    answer:
      "StorenTech AI looks at how calls and callbacks work today as part of its AI Opportunity Map, and recommends whether a person-approved callback list or an outbound AI call is the right first step.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the three on-page Q&As word for word. No HowTo schema.
 */
export const whatAiReallyCostsPerTaskFaqs = [
  {
    question: "How much does it cost to run an AI task?",
    answer:
      "It depends on how much text the model has to read and write, and on which model you use. A short, routine task on a cheaper model costs less than a long, hard task on a top model. There is no honest flat price that fits every business. What you can do is assign the right model to each job and track cost per result, such as the cost to handle one ticket or qualify one lead.",
  },
  {
    question: "How do you keep AI costs predictable?",
    answer:
      "Match each job to the right model: send routine work to cheaper models and hard reasoning to stronger ones. Track cost per result, not only the monthly bill, so you can see what one finished job actually costs to run. A paid AI Opportunity Map shows that running cost next to the return before you build. AI Opportunity Maps start at $1,000.",
  },
  {
    question: "What is cost per result?",
    answer:
      "Cost per result is what it costs to run the AI for one finished unit of work, such as one ticket handled or one lead qualified. It is more useful than a monthly total because you can compare that cost to the value of the result. If the number rises, you can check the job and the model, not just the invoice.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the three on-page Quick answers word for word.
 */
export const dontChaseEveryNewAiModelFaqs = [
  {
    question: "Do I need the newest AI model for my small business?",
    answer:
      "No. You need one that does your job correctly at a cost you accept. A newer model is worth testing when it solves a problem you actually have.",
  },
  {
    question: "Should I trust AI model rankings?",
    answer:
      "Use them to find models you might test. A ranking measures a standard set of tasks, which may not match the requests your customers send you.",
  },
  {
    question: "What if the model I use is discontinued?",
    answer:
      "Test a replacement on your saved examples before the old model goes away. Ask your provider or developer to tell you about retirement notices as early as possible.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the three on-page Quick answers word for word.
 */
export const aiGot84PercentCheaperIn2026Faqs = [
  {
    question: "How much cheaper did AI get in 2026?",
    answer:
      "Per OpenRouter's report, the average price per million paid tokens fell 84%, from $0.88 to $0.14, between the first full week of January and the week of November 23.",
  },
  {
    question: "Will my business pay 84% less?",
    answer:
      "Not automatically. That is an average across the platform. Your cost depends on the job, the model and how often you run it.",
  },
  {
    question: "What drove the drop?",
    answer:
      "Mostly prompt caching, a shift to open-weight models, and a more input-heavy mix of work, per Fig. V.2.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the three on-page Quick answers word for word.
 */
export const aiAgentsTookOver2026FiveEverydayJobs2027Faqs = [
  {
    question: "How much of AI use was agents in 2026?",
    answer:
      "On OpenRouter, agentic keys sent 79% of tokens in November 2026, up from 19% in December 2025.",
  },
  {
    question: "When did agents pass humans?",
    answer: "The report says February 6.",
  },
  {
    question: "Do agents replace people?",
    answer:
      "The report does not say that. Its finding is about how much work agents do on the platform, not about jobs.",
  },
] as const satisfies readonly BlogFaq[];

/**
 * FAQ visible copy is the source of truth for FAQPage JSON-LD.
 * Mirror the three on-page Quick answers word for word.
 */
export const useMoreAiPayTheSameOrLessFaqs = [
  {
    question: "Can a company use more AI without paying more?",
    answer:
      "In OpenRouter's data, 31% of growing enterprise accounts spent the same or less in November than in June while sending more tokens.",
  },
  {
    question: "How many accounts grew their usage?",
    answer:
      "57% of the 2,734 tracked enterprise accounts sent more tokens per day in November than in June.",
  },
  {
    question: "Is this true for small businesses?",
    answer: "The report does not say. It has no small-business segment.",
  },
] as const satisfies readonly BlogFaq[];

export const blogPosts: readonly BlogPost[] = [
  {
    slug: "dont-chase-every-new-ai-model",
    title:
      "Don't Chase Every New AI Model: How to Pick (and Stick With) What Works",
    metaTitle: "How to Choose an AI Model for Your Small Business",
    description:
      "New AI models keep arriving. See how an Orange County small business can pick one based on its own work and switch only for a good reason.",
    datePublished: "2026-12-31",
    faqs: dontChaseEveryNewAiModelFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "ai-got-84-percent-cheaper-in-2026",
    title: "AI Got 84% Cheaper in 2026: What That Means for Your Business",
    metaTitle: "AI Got 84% Cheaper in 2026: What It Means for Your Business",
    description:
      "OpenRouter's State of AI 2026 report shows the average price of a million AI tokens fell 84% this year. Here is what that means for your business.",
    datePublished: "2026-12-08",
    faqs: aiGot84PercentCheaperIn2026Faqs,
    indexCta: "Read the post",
  },
  {
    slug: "ai-agents-took-over-2026-five-everyday-jobs-2027",
    title:
      "2026 Was the Year AI Agents Took Over: 5 Everyday Jobs an Agent Can Handle in 2027",
    metaTitle: "2026: The Year AI Agents Took Over, and 5 Jobs for 2027",
    description:
      "AI agents sent 79% of tokens on OpenRouter in November 2026. Here is what an agent is and five everyday jobs one can handle in 2027.",
    datePublished: "2026-12-08",
    faqs: aiAgentsTookOver2026FiveEverydayJobs2027Faqs,
    indexCta: "Read the post",
  },
  {
    slug: "use-more-ai-pay-the-same-or-less",
    title: "Use More AI, Pay the Same (or Less)",
    metaTitle: "Use More AI, Pay the Same or Less: What 2026 Data Shows",
    description:
      "In OpenRouter's 2026 report, 57% of enterprise accounts used more AI in November than June, and 31% of those spent the same or less.",
    datePublished: "2026-12-08",
    faqs: useMoreAiPayTheSameOrLessFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "what-ai-really-costs-per-task",
    title: "What AI Really Costs Per Task, and How to Keep It Predictable",
    metaTitle: "What AI Costs Per Task, and How to Keep It Predictable",
    description:
      "Worried an AI bill will balloon? See what a task really costs to run, how to track cost per result, and how an AI Opportunity Map keeps spend predictable.",
    datePublished: "2026-12-02",
    faqs: whatAiReallyCostsPerTaskFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "ai-outbound-callbacks-what-to-settle-first",
    title:
      "Should AI Call Your Clients Back? What to Settle Before It Dials",
    metaTitle:
      "Should AI Call Your Clients Back? Settle This First | StorenTech AI",
    description:
      "AI can now place outbound calls through your existing phone line. What an Orange County firm or contractor should settle before letting AI call anyone.",
    datePublished: "2026-11-29",
    faqs: aiOutboundCallbacksWhatToSettleFirstFaqs,
    indexCta: "Read the post",
    hero: {
      avif: "/blog/ai-outbound-callbacks-what-to-settle-first.avif",
      webp: "/blog/ai-outbound-callbacks-what-to-settle-first.webp",
      width: 1920,
      height: 1080,
      alt: "StorenTech AI blog header reading Should AI call your clients back?, beside a phone with a voice waveform and green call button next to a callback checklist with two items checked and one paused.",
    },
    ogImage: {
      src: "/blog/ai-outbound-callbacks-what-to-settle-first-1200x630.png",
      width: 1200,
      height: 630,
      alt: "StorenTech AI blog header reading Should AI call your clients back?, beside a phone with a voice waveform and green call button next to a callback checklist with two items checked and one paused.",
      type: "image/png",
    },
  },
  {
    slug: "comparing-ai-consultants-what-you-are-buying",
    title:
      "Comparing AI Help? Know Whether You're Buying a Checklist, a Working Pilot or a Monthly Service",
    metaTitle:
      "Comparing AI Proposals? Know What You're Buying | StorenTech AI",
    description:
      "An AI audit, a working pilot and a monthly service are different things. Five plain questions an Orange County owner can use to compare AI proposals.",
    datePublished: "2026-11-24",
    faqs: comparingAiConsultantsWhatYouAreBuyingFaqs,
    indexCta: "Read the post",
    hero: {
      avif: "/blog/comparing-ai-consultants-what-you-are-buying.avif",
      webp: "/blog/comparing-ai-consultants-what-you-are-buying.webp",
      width: 1920,
      height: 1080,
      alt: "StorenTech AI blog header reading Checklist, working pilot or monthly service, beside three cards showing a checklist, a gear with a play button, and a calendar with refresh arrows under a balance scale.",
    },
    ogImage: {
      src: "/blog/comparing-ai-consultants-what-you-are-buying-1200x630.png",
      width: 1200,
      height: 630,
      alt: "StorenTech AI blog header reading Checklist, working pilot or monthly service, beside three cards showing a checklist, a gear with a play button, and a calendar with refresh arrows under a balance scale.",
      type: "image/png",
    },
  },
  {
    slug: "law-firm-case-status-updates",
    title:
      "When Clients Keep Calling for Case Updates, What Should an Orange County Firm Try First?",
    metaTitle: "When Clients Keep Calling for Case Updates | StorenTech AI",
    description:
      "Existing clients calling for case updates eat staff time. What an Orange County firm can try first, and why a person should approve every status update.",
    datePublished: "2026-11-20",
    faqs: lawFirmCaseStatusUpdatesFaqs,
    indexCta: "Read the post",
    hero: {
      png: "/blog/law-firm-case-status-updates.png",
      width: 1920,
      height: 1080,
      alt: "Calm law office reception desk with a phone and a screen showing a short case-update note ready to review.",
    },
    ogImage: {
      src: "/blog/law-firm-case-status-updates-1200x630.png",
      width: 1200,
      height: 630,
      alt: "Calm law office reception desk with a phone and a screen showing a short case-update note ready to review.",
      type: "image/png",
    },
  },
  {
    slug: "weekly-report-download-rebuild",
    title: "The Weekly Report Your Office Still Downloads and Rebuilds by Hand",
    metaTitle:
      "The Weekly Report Your Office Still Downloads and Rebuilds by Hand | StorenTech AI",
    description:
      "If someone in your Orange County office rebuilds the same report every week from two portals, here is what to check first before reaching for AI.",
    datePublished: "2026-11-18",
    faqs: weeklyReportDownloadRebuildFaqs,
    indexCta: "Read the post",
    hero: {
      png: "/blog/weekly-report-download-rebuild.png",
      width: 1920,
      height: 1080,
      alt: "Monday-morning desk with coffee, printouts and a laptop showing a spreadsheet rebuilt by hand.",
    },
    ogImage: {
      src: "/blog/weekly-report-download-rebuild-1200x630.png",
      width: 1200,
      height: 630,
      alt: "Monday-morning desk with coffee, printouts and a laptop showing a spreadsheet rebuilt by hand.",
      type: "image/png",
    },
  },
  {
    slug: "law-firm-ai-data-storage-check",
    title:
      "Before Your Law Firm Connects Client Data to a New AI Tool, Check These Storage Settings",
    metaTitle:
      "Before Your Law Firm Connects Client Data to a New AI Tool | StorenTech AI",
    description:
      "Before an Orange County law firm puts client data into an AI tool, check where prompts and uploads are stored, who sees them and what's on by default.",
    datePublished: "2026-11-16",
    faqs: lawFirmAiDataStorageCheckFaqs,
    indexCta: "Read the post",
    hero: {
      png: "/blog/law-firm-ai-data-storage-check.png",
      width: 1920,
      height: 1080,
      alt: "Law office desk with a laptop open to storage settings, a client file folder and a blank checklist.",
    },
    ogImage: {
      src: "/blog/law-firm-ai-data-storage-check-1200x630.png",
      width: 1200,
      height: 630,
      alt: "Law office desk with a laptop open to storage settings, a client file folder and a blank checklist.",
      type: "image/png",
    },
  },
  {
    slug: "office-procedures-ai-instructions",
    title:
      "Write It Down Once: Turning Your Office's Procedures into Instructions an AI Assistant Can Follow",
    metaTitle:
      "Write It Down Once: Office Procedures as AI Instructions | StorenTech AI",
    description:
      "How Orange County owners can write one office procedure so a person or AI assistant can follow it — with a human approving anything that leaves the office.",
    datePublished: "2026-11-13",
    faqs: officeProceduresAiInstructionsFaqs,
    indexCta: "Read the post",
    hero: {
      png: "/blog/office-procedures-ai-instructions-1200x630.png",
      width: 1200,
      height: 630,
      alt: "Write It Down Once: Turning Your Office's Procedures into Instructions an AI Assistant Can Follow",
    },
    ogImage: {
      src: "/blog/office-procedures-ai-instructions-1200x630.png",
      width: 1200,
      height: 630,
      alt: "Write It Down Once: Turning Your Office's Procedures into Instructions an AI Assistant Can Follow",
      type: "image/png",
    },
  },
  {
    slug: "california-law-firm-ai-receptionist",
    title:
      "Can a California Law Firm Use an AI Receptionist? What the State Bar's AI Guidance Asks of You",
    metaTitle:
      "Can a California Law Firm Use an AI Receptionist? | StorenTech AI",
    description:
      "What the State Bar of California's generative AI guidance asks of firms considering an AI receptionist. Not legal advice.",
    datePublished: "2026-11-11",
    faqs: californiaLawFirmAiReceptionistFaqs,
    indexCta: "Read the post",
    hero: {
      png: "/blog/california-law-firm-ai-receptionist.png",
      width: 1920,
      height: 1080,
      alt: "Can a California Law Firm Use an AI Receptionist? What the State Bar's AI Guidance Asks of You",
    },
    ogImage: {
      src: "/blog/california-law-firm-ai-receptionist-1200x630.png",
      width: 1200,
      height: 630,
      alt: "Can a California Law Firm Use an AI Receptionist? What the State Bar's AI Guidance Asks of You",
      type: "image/png",
    },
  },
  {
    slug: "law-firm-missed-calls",
    title:
      "When a Potential Client Calls Your Law Firm After Hours, What Happens?",
    metaTitle:
      "When a Potential Client Calls Your Law Firm After Hours | StorenTech AI",
    description:
      "What a potential client hears when they call an Orange County law firm after hours, and what to fix first so fewer callers hang up.",
    datePublished: "2026-11-09",
    faqs: lawFirmMissedCallsFaqs,
    indexCta: "Read the post",
    hero: {
      png: "/blog/law-firm-missed-calls.png",
      width: 1920,
      height: 1080,
      alt: "When a Potential Client Calls Your Law Firm After Hours, What Happens?",
    },
    ogImage: {
      src: "/blog/law-firm-missed-calls-1200x630.png",
      width: 1200,
      height: 630,
      alt: "When a Potential Client Calls Your Law Firm After Hours, What Happens?",
      type: "image/png",
    },
  },
  {
    slug: "questions-before-hiring-ai-developer",
    title: "5 Questions to Ask Before Hiring an AI Developer",
    metaTitle: "5 Questions to Ask Before Hiring an AI Developer | StorenTech AI",
    description:
      "Before you hire anyone to build AI for your business, ask these five questions about scope, account ownership, support and how to switch it off.",
    datePublished: "2026-11-02",
    faqs: questionsBeforeHiringAiDeveloperFaqs,
    indexCta: "Read the post",
    hero: {
      png: "/blog/questions-before-hiring-ai-developer.png",
      width: 1920,
      height: 1080,
      alt: "5 Questions to Ask Before Hiring an AI Developer",
    },
    ogImage: {
      src: "/blog/questions-before-hiring-ai-developer-1200x630.png",
      width: 1200,
      height: 630,
      alt: "5 Questions to Ask Before Hiring an AI Developer",
      type: "image/png",
    },
  },
  {
    slug: "ai-phone-agent-changed-overnight",
    title:
      "Your AI Phone Agent May Have Changed Overnight. Here's How to Tell.",
    metaTitle:
      "Your AI Phone Agent May Have Changed Overnight | StorenTech AI",
    description:
      "Many AI phone tools update themselves without asking. Here's how an owner can tell which version is running, test after an update and lock it.",
    datePublished: "2026-11-02",
    faqs: aiPhoneAgentChangedOvernightFaqs,
    indexCta: "Read the post",
    hero: {
      png: "/blog/ai-phone-agent-changed-overnight.png",
      width: 1920,
      height: 1080,
      alt: "Your AI Phone Agent May Have Changed Overnight. Here's How to Tell.",
    },
    ogImage: {
      src: "/blog/ai-phone-agent-changed-overnight-1200x630.png",
      width: 1200,
      height: 630,
      alt: "Your AI Phone Agent May Have Changed Overnight. Here's How to Tell.",
      type: "image/png",
    },
  },
  {
    slug: "after-hours-calls-contractors",
    title: "What After-Hours Calls Are Worth to a Plumbing or HVAC Business",
    metaTitle:
      "What After-Hours Calls Are Worth | StorenTech AI",
    description:
      "A simple way for Orange County plumbing, HVAC and other contractors to work out what missed after-hours calls cost, using your own numbers.",
    datePublished: "2026-11-02",
    faqs: afterHoursCallsContractorsFaqs,
    indexCta: "Read the post",
    hero: {
      png: "/blog/after-hours-calls-contractors.png",
      width: 1920,
      height: 1080,
      alt: "What After-Hours Calls Are Worth to a Plumbing or HVAC Business",
    },
    ogImage: {
      src: "/blog/after-hours-calls-contractors-1200x630.png",
      width: 1200,
      height: 630,
      alt: "What After-Hours Calls Are Worth to a Plumbing or HVAC Business",
      type: "image/png",
    },
  },
  {
    slug: "pick-first-ai-project",
    title:
      "Start With One Problem: How a Small Business Should Pick Its First AI Project",
    metaTitle: "Start With One Problem | StorenTech AI",
    description:
      "Don't start with an AI tool. Start with one problem. A simple way for small-business owners to pick a first AI project that pays off and is easy to check.",
    datePublished: "2026-10-30",
    faqs: pickFirstAiProjectFaqs,
    indexCta: "Read the post",
    hero: {
      avif: "/blog/pick-first-ai-project.avif",
      webp: "/blog/pick-first-ai-project.webp",
      width: 1600,
      height: 900,
      alt: "StorenTech AI blog header reading Start with one problem, beside a business owner holding a marker next to a whiteboard that lists Missed calls, Slow replies, Unpaid invoices, and After-hours calls, with Missed calls circled.",
    },
  },
  {
    slug: "hugging-face-github-explained",
    title:
      "Hugging Face and GitHub, Explained: What They Are and Why Your AI Work Should Live There",
    metaTitle: "Hugging Face and GitHub, Explained | StorenTech AI",
    description:
      "Hugging Face and GitHub in plain English: what each one does, why your AI tools and code should live there, and five questions to ask your developer.",
    datePublished: "2026-10-28",
    faqs: huggingFaceGithubExplainedFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "ai-sorts-leads-service-requests",
    title:
      "AI Can Sort Your Leads and Service Requests in Seconds. Here's Where a Person Should Still Decide.",
    metaTitle:
      "AI Can Sort Your Leads and Service Requests | StorenTech AI",
    description:
      "AI can now sort leads and service requests almost instantly. Here's what to let it sort, and the decisions a person in your business should still make.",
    datePublished: "2026-10-26",
    faqs: aiSortsLeadsServiceRequestsFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "monthly-automation-check-up",
    title: "Is Your Automation Actually Working?",
    metaTitle: "Is Your Automation Actually Working? | StorenTech AI",
    description:
      "Automations rarely crash loudly. They quietly stop doing the job. A 10-minute monthly check-up to see if yours are still working.",
    datePublished: "2026-10-23",
    faqs: monthlyAutomationCheckUpFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "ai-voice-agent-small-business",
    title:
      "What a Voice Agent Can Do for a Small Business: Answer, Book, Sell",
    metaTitle:
      "What a Voice Agent Can Do for a Small Business | StorenTech AI",
    description:
      "An AI voice agent can answer every call, book appointments and handle sales questions for contractors and field service firms, while your team owns the customer.",
    datePublished: "2026-10-21",
    faqs: aiVoiceAgentSmallBusinessFaqs,
    indexCta: "Read the post",
    hero: {
      avif: "/blog/ai-voice-agent-small-business.avif",
      webp: "/blog/ai-voice-agent-small-business.webp",
      width: 1600,
      height: 900,
      alt: "StorenTech AI blog header reading Turn missed calls into booked jobs, beside a phone showing an incoming call answered by AI on the first ring and a Today calendar with a new job booked.",
    },
  },
  {
    slug: "what-should-your-business-ai-be-allowed-to-do",
    title:
      "Before AI Clicks Submit: 4 Questions to Decide What Your Business AI Is Allowed to Do",
    metaTitle: "Before AI Clicks Submit: 4 Questions | StorenTech AI",
    description:
      "Before AI clicks a button for your business, answer 4 questions: what it can see, what it can change, what needs your yes, and who owns it.",
    datePublished: "2026-10-17",
    faqs: whatShouldYourBusinessAiBeAllowedToDoFaqs,
    indexCta: "Read the post",
    hero: {
      avif: "/blog/what-should-your-business-ai-be-allowed-to-do.avif",
      webp: "/blog/what-should-your-business-ai-be-allowed-to-do.webp",
      width: 1600,
      height: 900,
      alt: "Before AI clicks submit",
    },
  },
  {
    slug: "ai-pull-reports-from-vendor-portals",
    title:
      "Stop Losing Fridays to Portals. How AI Can Pull Reports From Websites That Don't Connect to Anything",
    metaTitle: "AI That Pulls Reports From Vendor Portals | StorenTech AI",
    description:
      "If your team logs into vendor websites to copy numbers into spreadsheets, AI can now do the reading while a person approves anything that changes.",
    datePublished: "2026-10-17",
    faqs: aiPullReportsFromVendorPortalsFaqs,
    indexCta: "Read the post",
    hero: {
      avif: "/blog/ai-pull-reports-from-vendor-portals.avif",
      webp: "/blog/ai-pull-reports-from-vendor-portals.webp",
      width: 1600,
      height: 900,
      alt: "Stop losing Fridays to portals",
    },
  },
  {
    slug: "ai-model-retirement-nov-30-business-checklist",
    title:
      "One Popular AI Model Retires Nov. 30. A 15-Minute Check for Business Owners",
    metaTitle:
      "AI Model Retiring Nov. 30? A Business Checklist | StorenTech AI",
    description:
      "Claude Sonnet 4.5 retires Nov. 30, 2026 on Anthropic's API. A 15-minute check to see if your chatbot, assistant or automation depends on it.",
    datePublished: "2026-10-15",
    faqs: aiModelRetirementNov30BusinessChecklistFaqs,
    indexCta: "Read the post",
    hero: {
      avif: "/blog/ai-model-retirement-nov-30-business-checklist.avif",
      webp: "/blog/ai-model-retirement-nov-30-business-checklist.webp",
      width: 1600,
      height: 900,
      alt:
        "StorenTech AI blog header with the line Swapping an AI model is like swapping an employee, beside a desk with a laptop chat window, a November calendar with the 30th circled, and a sticky note reading Ask your vendor.",
    },
  },
  {
    slug: "when-ai-agents-dont-stop",
    title:
      "When AI Agents Don't Stop: What Anthropic's Report Means for Your Business",
    metaTitle: "When AI Agents Don't Stop: Anthropic's Report | StorenTech AI",
    description:
      "AI agents can take actions nobody intended, like submitting the wrong form. Here's what Anthropic's Oct 9 report means for small business owners.",
    datePublished: "2026-10-12",
    faqs: whenAiAgentsDontStopFaqs,
    indexCta: "Read the post",
    hero: {
      avif: "/blog/when-ai-agents-dont-stop.avif",
      webp: "/blog/when-ai-agents-dont-stop.webp",
      width: 1600,
      height: 900,
      alt: "StorenTech AI blog header reading Keep your AI agents safe, with the line Guardrails, approvals, limited access, beside a shield with a checkmark inside dashed rings.",
    },
  },
  {
    slug: "ai-tool-cleanup-checklist",
    title:
      "Your Business Probably Has More AI Tools Than You Think. Here's a Cleanup Checklist",
    metaTitle: "AI Tool Cleanup Checklist for Small Business | StorenTech AI",
    description:
      "Your business likely uses more AI than you think. A quick checklist to count every AI tool, who owns it, and what it can touch.",
    datePublished: "2026-10-12",
    faqs: aiToolCleanupChecklistFaqs,
    indexCta: "Read the post",
    hero: {
      avif: "/blog/ai-tool-cleanup-checklist.avif",
      webp: "/blog/ai-tool-cleanup-checklist.webp",
      width: 1600,
      height: 900,
      alt: "StorenTech AI blog header showing Count your AI tools before you add another one, beside a checklist labeled AI tools and keep or cut choices for chat, calendar, email, documents, voice, and other apps.",
    },
  },
  {
    slug: "ai-agent-cost-controls",
    title:
      "What Does It Cost to Run an AI Agent? How to Keep the Bill From Surprising You",
    metaTitle: "AI Agent Cost Controls for Business | StorenTech AI",
    description:
      "Agents can work all night—and spend all night. How Orange County owners set budgets, hard caps, and cost-per-workflow tracking before surprise bills.",
    datePublished: "2026-10-05",
    faqs: aiAgentCostControlsFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "nvidia-ai-agent-safety-explained",
    title:
      "NVIDIA Just Put a Safety Boundary Around AI Agents. Here's What It Means for Your Business",
    metaTitle:
      "NVIDIA's New AI Agent Safety Boundary, Explained for Business Owners",
    description:
      "NVIDIA launched new safety tools for AI agents. Here's what OpenShell and Sentry mean for Orange County business owners, in plain English.",
    datePublished: "2026-09-29",
    faqs: nvidiaAiAgentSafetyFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "zapier-webhooks-ai-agents",
    title:
      "Zapier + AI Agents, Explained for Business Owners: Get the Busywork Done (and Keep the Final Say)",
    metaTitle: "Zapier + AI Agents for Business Owners | StorenTech AI",
    description:
      "New to automation? Learn what Zapier does, how an AI assistant can handle busywork, and why a person still approves anything that goes out.",
    datePublished: "2026-09-28",
    faqs: zapierWebhooksAiAgentsFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "mastermind-hybrid-ai",
    title:
      "Mastermind Hybrid AI: Local Models + Frontier Models (When Each Earns Its Keep)",
    metaTitle: "Mastermind Hybrid AI: Local + Frontier | StorenTech",
    description:
      "StorenTech’s Mastermind hybrid runs local open-source models for volume and privacy, frontier models when judgment earns the spend — after a paid AI Opportunity Map.",
    datePublished: "2026-09-25",
    faqs: mastermindHybridFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "ai-security-for-ai-employees",
    title: "AI Security for AI Employees (Process, Not Vibes)",
    metaTitle: "AI Security for AI Employees | StorenTech AI",
    description:
      "Frontier AI capability + eval containment failures mean SMBs need process, not vibes. How StorenTech hires AI employees after a paid AI Opportunity Map — with retention, least privilege, human approval, and staging.",
    datePublished: "2026-09-23",
    faqs: aiSecurityFaqs,
    indexCta: "Read the post",
  },
  {
    slug: "what-is-an-automation-roi-analysis",
    title: "What Is an AI Opportunity Map?",
    metaTitle: "What Is an AI Opportunity Map? | StorenTech AI",
    description:
      "An AI Opportunity Map is a paid report that shows which automations pay back first. AI Opportunity Maps start at $1,000. Builds after the Map are paid.",
    datePublished: "2026-09-21",
    faqs: roiAnalysisFaqs,
  },
];

export function getPost(slug: string) {
  return blogPosts.find((post) => post.slug === slug);
}

export function postPath(slug: string) {
  return `/blog/${slug}`;
}

export function postUrl(slug: string) {
  return `${site.url}${postPath(slug)}`;
}

const BLOG_JSON_LD_TIME_ZONE = "America/Los_Angeles";
const BLOG_JSON_LD_LOCAL_TIME = "08:00:00";
const GMT_OFFSET = /GMT([+-]\d{2}:\d{2})/;

/**
 * Schema.org datePublished/dateModified. Date-only catalog values become
 * 08:00 America/Los_Angeles with the correct PST/PDT offset.
 */
export function blogJsonLdDate(value: string): string {
  const trimmed = value.trim();
  if (/T/.test(trimmed) && /(?:Z|[+-]\d{2}:\d{2})$/i.test(trimmed)) {
    return trimmed;
  }

  const date = trimmed.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`Invalid blog JSON-LD date: ${value}`);
  }

  const probe = new Date(`${date}T16:00:00.000Z`);
  const tzName = new Intl.DateTimeFormat("en-US", {
    timeZone: BLOG_JSON_LD_TIME_ZONE,
    timeZoneName: "longOffset",
  })
    .formatToParts(probe)
    .find((part) => part.type === "timeZoneName")?.value;
  const offset = tzName?.match(GMT_OFFSET)?.[1];
  if (!offset) {
    throw new Error(
      `Could not resolve ${BLOG_JSON_LD_TIME_ZONE} offset for ${date}`,
    );
  }

  return `${date}T${BLOG_JSON_LD_LOCAL_TIME}${offset}`;
}
