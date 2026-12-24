# StorenTech AI

Production marketing site for StorenTech AI, Vincent Jackson’s full-service AI agency in Orange County, CA.

Stack: Next.js App Router, TypeScript, custom CSS. Contact form posts to `/api/inquiry` and, when set, to `INQUIRY_WEBHOOK_URL`.

## Local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |

Environment:

- `NEXT_PUBLIC_SITE_URL` — public origin for metadata, sitemap, and Open Graph (default `https://www.storentechai.com`). If this is set on Vercel, it must be `https://www.storentechai.com` or it will override the default.
- `NEXT_PUBLIC_INTAKE_URL` — Start your map CTA. Default is the Google Calendar booking link. Set to `https://onboarding.storentechai.com` when ONB1 is live. Not Stripe `/pay`.
- `INQUIRY_WEBHOOK_URL` — optional. If set, each inquiry is `POST`ed as JSON (`name`, `email`, `company`, `broken`, `submittedAt`, `source`)
- `DATABASE_URL` — Neon/Postgres URL for `/free-ai-map` leads (`free_map_leads`). If unset, a valid submit still shows the prompt and nothing is stored. Create the table with `npm run migrate:free-map-leads`.
- Google Search Console verification is hardcoded in the root layout (`google-site-verification`) and is emitted on every page in every environment. `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` is unused for that tag.
- `NEXT_PUBLIC_BING_SITE_VERIFICATION` — optional. Bing Webmaster Tools token. Emitted as `msvalidate.01` only when set; empty values produce no tag.
- `AI_CHAT_ENABLED` — preview-only. Set `true` on Vercel Preview to allow the floating FAQ widget to call the model. Forced off when `VERCEL_ENV=production`. If unset, or if no AI Gateway key is present, the widget keeps the scripted FAQ.
- `NEXT_PUBLIC_AI_CHAT_ENABLED` — preview-only client flag. Set `true` on Preview builds so the widget posts to `/api/chat`. Leave unset in Production.
- `AI_GATEWAY_API_KEY` — optional. Authenticates the AI SDK to Vercel AI Gateway. On Vercel Preview, Functions send OIDC as the `x-vercel-oidc-token` request header (not `VERCEL_OIDC_TOKEN`); that is enough, so do not buy a key.
- `AI_CHAT_MODEL` or `AI_GATEWAY_MODEL` — optional Gateway model id (`provider/model`). Default `spacexai/grok-4.7`.

## Pages

- `/` — leak-map hero; AI Opportunity Map (Automation ROI Analysis); Sarah; humans in the loop. Start your map → `site.intakeUrl` (calendar booking). No “See the work.”
- `/opportunity` — AI Opportunity Map service page. `/ai-opportunity-map`, `/map`, and `/roia` permanently redirect here (301, single hop).
- `/work` — services catalog; map first, then the Build Plan
- `/how-it-works` — paid AI Opportunity Map, then the Build Plan
- `/about` — StorenTech AI; humans in the loop
- `/contact` — name, email, company, what’s broken
- `/free-ai-map` — free Opportunity Map **prompt** (not the paid Map). Lead capture, then the copy-paste prompt on the page. CTA is a free AI Opportunity Map **conversation**.
- `/pay` and `pay.storentechai.com` — temporary redirect (307) to the homepage (`https://www.storentechai.com/`). Former Stripe Payment Link is retired. Not the Start your map CTA.
- `/redo` — permanently redirects to the homepage (`https://www.storentechai.com/`), including trailing slash, query strings, and the same path on `pay.storentechai.com`.
- `/ceo`, `/cfo`, `/ops` — permanently redirect to the homepage.
- `/for/<slug>` — private company previews and postcard voice demos. Noindex, not in the sitemap. Printed QR codes use the path with no trailing slash (`/for/connected-heating`). A slash at the end 301s to that path.

## Postcard voice demos

Data-driven pages at `/for/<business>`. Each prospect is one row in `src/lib/demo/prospects.ts` (`slug`, `company`, `city`, `trade`, `demoPromptExample`, `vertical`, `createdAt`, `active`, optional `expiresAt`, `cta`, `showOffer`, `slot4`, `showMessageVincent`, `bookCallHref`). Expiry defaults to `createdAt` plus 90 days. Unknown slugs 404. Inactive or expired slugs show “This demo has ended” with Book a call. Routes are noindex, nofollow (HTML meta plus `X-Robots-Tag`) and stay out of `sitemap.xml`. Do not add `/for` to `robots.txt` disallow.

**Take a page down:** set `active: false` on that row (one-line config change), or set `DEMO_PAGES_DISABLED=true` to end every demo.

**One-line page switches** on that row:

- Fourth service slot: `slot4: "missed-call-textback"` (default), `"placeholder"`, or `"hidden"`.
- Book a call URL: `bookCallHref` (default is the site Book a call calendar URL).
- Message Vincent text link: `showMessageVincent: false` (default). Do not turn on until Vincent confirms.
- Offer block: `showOffer: false` (default). Leave it off. The draft offer is not rendered. The allowed price line stays `AI Opportunity Maps start at $1,000.`

The widget is Vapi Web only. No phone numbers and no subdomains. The spoken demo persona is Sarah (postcard: “Scan to talk with Sarah”). She is still a **separate** demo assistant in a separate Vapi org, with `DEMO_VAPI_*` env vars, never Sarah’s production assistant. The company name is passed as `assistantOverrides.variableValues.companyName` (`{{companyName}}` in the prompt). HVAC config to paste into that org: `src/lib/demo/assistants/hvac.v1.json`.

### Env vars (Preview or Production as needed; this PR does not set them)

| Name | Purpose |
| --- | --- |
| `DEMO_VAPI_PUBLIC_KEY` | Public key from the **demo** Vapi org. Not Sarah’s key. |
| `DEMO_VAPI_ASSISTANT_ID_HVAC` | Saved HVAC demo assistant id in that org. Add `DEMO_VAPI_ASSISTANT_ID_<VERTICAL>` for later verticals. |
| `DEMO_PAGES_DISABLED` | `true` ends every postcard demo. |
| `HUBSPOT_DEMO_TOKEN` | Optional private app token. `POST /api/demo/play` writes a timeline note on the company/contact matched by `st_demo_slug` or company name. No-op if unset. Never log this value. |

If `DEMO_VAPI_PUBLIC_KEY` or the vertical assistant id is missing, the widget shows `demo unavailable` and does not fall back to any other Vapi key.

### Vapi setup (separate org)

1. Create the assistant from `src/lib/demo/assistants/hvac.v1.json`. Confirm `maxDurationSeconds` is 210 (3.5 minutes). The page also stops the call client-side at 210 seconds with a visible timer.
2. Create a **public** API key (not a private key).
3. **Allowed Origins:** `https://storentechai.com`, `https://www.storentechai.com`, `https://storentech-website-bob.vercel.app`, and `https://*.vercel.app` for Preview URLs. Origins are scheme + host; paths are ignored. `https://*.vercel.app` matches one subdomain label (typical Vercel Preview hosts).
4. **Allowed Assistants:** only the HVAC demo assistant (and later vertical demo assistants). Turn **Transient Assistant** off so web calls can send `variableValues` only.
5. Do not attach a phone number. WebRTC transport is enough.

Visitor cap: 3 calls per slug per UTC day in `localStorage`, plus an in-memory IP cap on `POST /api/demo/play` (8 / 24 hours per slug).

GA4 events (existing production tag and consent gate): `demo_page_view`, `demo_call_start`, `demo_call_end` (`slug`, `duration`).

## Firebase App Hosting (recommended on GCP)

Region: **us-west1**.

1. Copy `.firebaserc.example.json` to `.firebaserc` and put in the Firebase project id.
2. Install the Firebase CLI and log in: `npm i -g firebase-tools && firebase login`
3. Create an App Hosting backend in us-west1, connected to this repo.
4. Set secrets in the backend (`INQUIRY_WEBHOOK_URL` if you use the form webhook). `apphosting.yaml` already declares `NEXT_PUBLIC_SITE_URL`.
5. Deploy from CI or `firebase deploy --only apphosting`

`apphosting.yaml` is the App Hosting run config. Do not put secrets in that file.

## Firebase Hosting (frameworks / Cloud Run)

`firebase.json` is configured for Firebase Hosting with a Next.js source and `frameworksBackend.region` of `us-west1`.

```bash
firebase experiments:enable webframeworks
firebase deploy --only hosting
```

Use App Hosting for a first-class Next.js backend; use Hosting + frameworks if that is already how the GCP project is wired.

## Vercel (alternate)

```bash
npx vercel
```

Set `NEXT_PUBLIC_SITE_URL` and `INQUIRY_WEBHOOK_URL` in the Vercel project environment. Framework preset: Next.js. No special config file is required.

## Offer (do not change on a whim)

1. Paid AI Opportunity Map (an Automation ROI Analysis): a comprehensive deep-dive report on the client’s business — not a quick assessment or a generic checklist. AI Opportunity Maps start at $1,000. The only thing called free is the 15-minute conversation.
2. After the map: the Build Plan. When AI takes the grind, your people get time back for the work that needs a human, so more gets done and the human touch stays where customers feel it. No multiplier or job-cut framing.
3. We do not publish retainers on this site. Ongoing work is scoped from the evidence in the map. The AI Opportunity Map is the paid front door, not a retainer.

Public contact: phone is `public/sarah-phone.png` (`alt="Call Sarah"`) as an image only. Never render `tel:`, `mailto:`, digits, or email addresses as HTML text. Write-us goes to `/contact` form only.
