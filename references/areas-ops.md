# Ops areas

## Ownership and access (always on)

The most expensive mistake on this list: a site that runs in someone else's account. Most of this can't be seen from outside, so it's mostly questions, asked once, after the scan.

Quick pass:
1. Domain registrar account in the owner's name, with their email and 2-factor on. (Ask. You can see the registrar with `whois` if it's installed, but not the account owner.)
2. Hosting, code repository, analytics, ad accounts and email service in the business's account, not a freelancer's or the AI builder's free workspace. (Ask.)
3. `features.builder` shows Lovable, Bolt, Replit, Framer, Webflow or Wix: can the code or site be exported if they leave? Say what each one allows if you know; otherwise tell them to check before they depend on it.
4. At least two people can log in to the domain and hosting, so one person leaving or getting locked out doesn't take the business offline.
5. **The name is theirs to use.** For a new brand or product name, search it in the USPTO trademark database (tmsearch.uspto.gov) for the same kind of business before printing anything or buying ads. Renaming after launch costs far more than a ten-minute search. (Ask if it's been done; give the link.)
6. **A breach plan,** with accounts, payments or a customer list: one line saying who they'd call and what they'd do if customer data leaked (every US state has a breach notice law, many with 30 to 60 day deadlines). Where the customer list lives and who can export it. (Ask.)

Sorting: domain or hosting in someone else's name is **Don't launch yet** (they can hold the business hostage, even by accident). No export path, no name search on a new brand, or no breach plan with customer data is **Fix this week**.

## Security and secrets (always on)

Quick pass:
1. `secrets.findings`: any live secret in the page or its scripts. A service_role Supabase key, an OpenAI, Anthropic or Stripe secret key in the browser means anyone can use it. **Stop and tell the user first**: rotate the key in the provider's dashboard, then move it server-side.
2. `exposedFiles`: `.env`, `.git/config` or config files served publicly.
3. `httpRedirect`: `http://` must redirect (301 or 308) to `https://`.
4. `securityHeaders`: HSTS, a Content-Security-Policy (even a basic one), `X-Content-Type-Options: nosniff`, clickjacking protection (`X-Frame-Options` or CSP `frame-ancestors`), `Referrer-Policy`.
5. `secrets.publicKeys` says "Supabase anon key": that's normal, but only safe when Row Level Security is on for every table. Check the code's migrations or ask them to check in the Supabase dashboard (Authentication > Policies).
6. `apiProbe.rawErrors`: a stack trace, server file path, database error or framework debug page came back from an API or the 404 page. It tells attackers what the site runs on and where the files are, and it looks broken to customers. Name the path and the kind; never paste the trace into the report.
7. `apiProbe.cors`: an API that answers any website (`*`) or echoes back whatever site asks. Harmless on truly public read-only data (a price list). A real problem when the endpoint returns anything about a logged-in user, or when `withCredentials` is true: then any site a customer visits can read their data. Check what the endpoint returns before you judge it.
8. `apiProbe.sessionCookiesWeak` / `cookieFlags`: a login or session cookie without `HttpOnly` (scripts, including injected ones, can steal it), without `Secure` (it travels over plain http) or with `SameSite=None`. Sign-in cookies usually appear only after logging in, so with accounts and the code open also read how the auth library sets them. Supabase's browser client keeps its session readable by scripts by design; note it once, don't flag it as a fault.
9. Accounts (on with logins or sign-ups): **can one customer see another customer's data?** This is the most common serious hole in AI-built apps. From the code: every route or query that takes an id (`/api/orders/[id]`, `?userId=`, `.eq('id', ...)`) must also check that the record belongs to the signed-in user (or rely on an RLS policy that does). Live test only with the user's OK and two test accounts they create: sign in as A, open one of A's records, note the id or URL, sign in as B, open the same URL. B must get a 403 or 404. Never try this with real customer accounts or ids.

Deep pass (code open): see code-checks.md.

Sorting: any live secret, exposed .env or .git, or Supabase tables without RLS is **Don't launch yet**. No HTTPS redirect is **Don't launch yet**. One customer able to see another's data is **Don't launch yet**, and so is CORS open to any site on an endpoint that returns user data. A made-up package in the dependencies is **Don't launch yet** (see code-checks.md). Raw errors, weak session cookie flags and missing headers are **Fix this week**. CORS `*` on public read-only data is **Later** at most, or nothing.

## AI cost and abuse limits (on with AI in the browser, an AI chatbot, AI SDKs in the code, sign-ups or forms)

Quick pass:
1. A monthly spending cap or budget alert is set in each AI provider account (OpenAI usage limits, Anthropic spend limits, Google Cloud budgets). (Ask.)
2. AI calls happen on the server, never straight from the browser with a key (`features.aiDirectCalls`).
3. Rate limits on routes that cost money: AI calls, sign-ups, password reset, form submits, email sends. Look for a limiter in the code (Upstash, Vercel or Cloudflare rules, middleware).
4. Stripe: Radar on, and a captcha or rate limit before card entry, so card testers can't run thousands of stolen cards through the checkout.

Why: a leaked key or an open AI endpoint can run up thousands of dollars overnight, and card-testing attacks bring chargeback fees and can get a Stripe account closed.

Sorting: AI key in the browser or no limit on an AI endpoint is **Don't launch yet**. No spend cap is **Don't launch yet** (a two-minute fix that caps the worst case). Missing rate limits on sign-up or forms are **Fix this week**.

## Domain and DNS (always on)

Quick pass:
1. `wwwVariant`: both `www` and the bare domain load and end on the same address.
2. HTTPS certificate valid (the scan would have failed otherwise) and set to renew automatically (hosts like Vercel, Netlify and Cloudflare do this).
3. Domain auto-renew on and the card on file is current. (Ask.)
4. No preview or staging domains indexed (search `site:` the preview domain if possible) and preview deployments are password-protected or noindexed.

Sorting: one of www or bare domain broken is **Don't launch yet**. Auto-renew off is **Don't launch yet** (domains lapse and get bought by squatters). Indexed preview URLs are **Fix this week**.

## Backups and uptime (on with a database, accounts, payments or a CMS)

Quick pass:
1. Database backups on (Supabase paid plans include daily backups; free plans don't). (Ask, or read the plan from the code's config.)
2. An uptime monitor that alerts someone (UptimeRobot, Better Stack, Vercel or the host's own). (Ask.)
3. Error tracking in the code (Sentry, LogRocket, Highlight, PostHog errors) so failures don't stay hidden.

Sorting: no backups on a database holding customer data is **Don't launch yet**. No uptime alert or error tracking is **Fix this week**.

## Launch-day load (on with payments, accounts, AI or a launch date)

Quick pass:
1. Hosting plan limits: free tiers cap bandwidth, function time and database connections. Name the plan's limit if you can tell it from the code or ask.
2. Email sending limits on the provider (a free plan may cap at 100 emails a day).
3. AI API rate limits on the account tier.
4. Heavy pages cached or static where possible.

Sorting: a free tier that will hit its cap with the expected launch traffic is **Don't launch yet** if they're running ads or a big announcement; otherwise **Fix this week**.

## Analytics and tracking (on with any tracker, or always as a suggestion if none)

Quick pass:
1. Some analytics is installed (`features.trackers` or `features.cookielessAnalytics`). If none, recommend a cookieless tool (Plausible, Fathom, Vercel or Cloudflare Web Analytics) since it needs no consent banner in most US states.
2. Tags don't fire twice (two GA tags, or GTM plus a hard-coded tag: count `gtag` and `G-` IDs).
3. A conversion event fires on the thank-you page or after checkout, not just page views.
4. UTM links planned for the launch posts so the owner can see what worked.
5. AI assistants as their own channel: in GA4, a custom channel group "AI assistants" where the source matches `chatgpt|openai|perplexity|copilot|gemini|claude`, placed above Referral, so visits from AI answers aren't lumped in with referrals. (Later.)

Sorting: no analytics at all is **Fix this week** (you can't measure launch day without it). Double tags or no conversion event is **Fix this week**.

## Ads readiness (on with ad pixels or ad UTM links)

Quick pass:
1. Each ad pixel has a conversion event on the real goal (lead, purchase, booking), not just PageView.
2. Meta: the domain is verified in Business Manager. (Ask.)
3. The landing page matches the ad's promise and loads fast on mobile.
4. A privacy policy that names the ad pixels is linked (Google Ads and Meta both require one for most ad types).
5. Server-side events (Meta Conversions API, Google enhanced conversions) if they spend real money, because browser pixels miss a growing share of conversions.

Sorting: pixels with no conversion event while ads are running is **Don't launch yet** (the ad platform can't optimize and money is wasted from day one). The rest is **Fix this week**.
